import hmac
import json
import os
import sqlite3
import time
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

DB = os.environ.get("TRACK_DB", "data/positions.db")
TOKEN = os.environ.get("TRACK_TOKEN", "")


def connect():
    db = sqlite3.connect(DB, timeout=3)
    db.row_factory = sqlite3.Row
    return db


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        self.request.settimeout(5)
        super().setup()

    def respond(self, status, body):
        content = json.dumps(body, allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        path = urlsplit(self.path).path
        try:
            with closing(connect()) as db:
                if path == "/health":
                    db.execute("SELECT 1 FROM positions LIMIT 1").fetchone()
                    return self.respond(200, {"status": "ok"})
                if path == "/vehicles":
                    rows = db.execute("""
                        SELECT vehicle, route, lat, lon, observed_at FROM (
                            SELECT *, row_number() OVER (
                                PARTITION BY vehicle ORDER BY observed_at DESC
                            ) AS rank FROM positions
                        ) WHERE rank = 1 ORDER BY vehicle
                    """)
                    now = time.time()
                    return self.respond(200, [
                        dict(row, stale=now - row["observed_at"] > 15) for row in rows
                    ])
        except sqlite3.Error:
            return self.respond(503, {"error": "storage unavailable"})
        self.respond(404, {"error": "unknown endpoint"})

    def do_POST(self):
        if self.path != "/positions":
            return self.respond(404, {"error": "unknown endpoint"})
        supplied = self.headers.get("Authorization", "").encode()
        if not hmac.compare_digest(supplied, f"Bearer {TOKEN}".encode()):
            return self.respond(401, {"error": "unauthorized"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                return self.respond(413, {"error": "invalid body size"})
            payload = json.loads(self.rfile.read(length))
            vehicle, route, lat, lon, observed_at = (
                payload[key] for key in ("vehicle", "route", "lat", "lon", "observed_at")
            )
            if not all(isinstance(value, str) and 0 < len(value.strip()) <= 64
                       for value in (vehicle, route)):
                raise ValueError
            for value, lower, upper in ((lat, -90, 90), (lon, -180, 180),
                                         (observed_at, 0, time.time() + 30)):
                if type(value) not in (int, float) or not lower <= value <= upper:
                    raise ValueError
        except (KeyError, TypeError, ValueError, TimeoutError, RecursionError):
            return self.respond(400, {"error": "invalid position"})

        try:
            with closing(connect()) as db, db:
                inserted = db.execute("""
                    INSERT INTO positions VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(vehicle, observed_at) DO NOTHING
                """, (vehicle, route, lat, lon, observed_at)).rowcount
                if not inserted:
                    existing = db.execute("""
                        SELECT route, lat, lon FROM positions
                        WHERE vehicle = ? AND observed_at = ?
                    """, (vehicle, observed_at)).fetchone()
                    if tuple(existing) != (route, lat, lon):
                        return self.respond(409, {"error": "position conflict"})
        except sqlite3.Error:
            return self.respond(503, {"error": "storage unavailable"})
        self.respond(201 if inserted else 200, {"stored": bool(inserted)})


def main():
    if len(TOKEN) < 24:
        raise SystemExit("Set TRACK_TOKEN with at least 24 characters.")
    os.makedirs(os.path.dirname(DB) or ".", exist_ok=True)
    with closing(connect()) as db, db:
        db.execute("PRAGMA journal_mode=WAL")
        db.execute("""
            CREATE TABLE IF NOT EXISTS positions (
                vehicle TEXT NOT NULL, route TEXT NOT NULL, lat REAL NOT NULL,
                lon REAL NOT NULL, observed_at REAL NOT NULL,
                PRIMARY KEY (vehicle, observed_at)
            )
        """)
    with ThreadingHTTPServer(("0.0.0.0", int(os.getenv("PORT", "8000"))), Handler) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
