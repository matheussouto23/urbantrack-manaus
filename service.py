import argparse
import hmac
import json
import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import urlopen


@contextmanager
def database(path):
    connection = sqlite3.connect(path, timeout=3)
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def position(data):
    if not isinstance(data, dict):
        raise ValueError("JSON deve ser um objeto")
    result = {}
    for key in ("vehicle", "route"):
        value = data.get(key)
        if not isinstance(value, str) or not value.strip() or len(value) > 80:
            raise ValueError(f"{key} deve ter de 1 a 80 caracteres")
        result[key] = value.strip()
    for key, limit in (("latitude", 90), ("longitude", 180)):
        value = data.get(key)
        if type(value) not in (int, float) or not -limit <= value <= limit:
            raise ValueError(f"{key} fora dos limites")
        result[key] = value
    timestamp = data.get("timestamp")
    if type(timestamp) is not int or not 0 < timestamp <= time.time() + 300:
        raise ValueError("timestamp deve ser Unix em segundos e não pode estar mais de 5 minutos no futuro")
    result["timestamp"] = timestamp
    return result


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        self.request.settimeout(5)
        super().setup()

    def reply(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.server.role != "ingest" or self.path not in ("/positions", "/alerts"):
            return self.reply(404, {"error": "rota inexistente"})
        supplied = self.headers.get("Authorization", "").encode()
        if not hmac.compare_digest(supplied, self.server.authorization):
            return self.reply(401, {"error": "credencial inválida"})
        if self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "envie application/json"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 4096:
                return self.reply(413, {"error": "envie de 1 a 4096 bytes"})
            payload = json.loads(self.rfile.read(size))
            if self.path == "/alerts":
                return self.create_alert(payload)
            data = position(payload)
        except TimeoutError:
            return self.reply(408, {"error": "tempo de leitura excedido"})
        except (ValueError, RecursionError):
            return self.reply(400, {"error": "posição ou JSON inválido"})
        try:
            with database(self.server.db) as connection:
                saved = connection.execute(
                    """INSERT INTO positions VALUES (:vehicle, :route, :latitude, :longitude, :timestamp)
                    ON CONFLICT(vehicle) DO UPDATE SET
                        route=excluded.route, latitude=excluded.latitude,
                        longitude=excluded.longitude, timestamp=excluded.timestamp
                    WHERE excluded.timestamp > positions.timestamp""",
                    data,
                ).rowcount
        except sqlite3.Error:
            return self.reply(503, {"error": "persistência indisponível"})
        self.reply(200, {"updated": bool(saved)})

    def create_alert(self, payload):
        data = position(payload)
        kind = payload.get("kind")
        note = payload.get("note", "")
        if kind not in ("collision", "breakdown", "obstruction") or not isinstance(note, str) or len(note) > 240:
            return self.reply(400, {"error": "ocorrência inválida"})
        alert = {**data, "kind": kind, "note": note.strip(), "id": uuid.uuid4().hex}
        try:
            with database(self.server.db) as connection:
                connection.execute("INSERT INTO alerts VALUES (?, ?, ?)",
                                   (alert["id"], int(time.time()), json.dumps(alert)))
                connection.execute("DELETE FROM alerts WHERE created < ?", (int(time.time()) - 86400,))
        except sqlite3.Error:
            return self.reply(503, {"error": "persistência indisponível"})
        self.reply(201, alert)

    def do_GET(self):
        path = urlsplit(self.path).path
        try:
            if path == "/health":
                with database(self.server.db) as connection:
                    table = "positions" if self.server.role == "ingest" else "snapshot"
                    connection.execute(f"SELECT 1 FROM {table} LIMIT 1").fetchone()
                return self.reply(200, {"status": "ok", "service": self.server.role})
            if path != "/positions":
                return self.reply(404, {"error": "rota inexistente"})
            if self.server.role == "ingest":
                with database(self.server.db) as connection:
                    connection.row_factory = sqlite3.Row
                    rows = connection.execute("SELECT * FROM positions ORDER BY vehicle").fetchall()
                    alerts = connection.execute(
                        "SELECT body FROM alerts WHERE created >= ? ORDER BY rowid DESC LIMIT 50",
                        (int(time.time()) - 86400,),
                    ).fetchall()
                return self.reply(200, {"positions": [dict(row) for row in rows],
                                        "alerts": [json.loads(row[0]) for row in alerts]})
            return self.query_positions()
        except sqlite3.Error:
            return self.reply(503, {"error": "persistência indisponível"})

    def query_positions(self):
        requested_at = time.time()
        try:
            with urlopen(self.server.upstream + "/positions", timeout=1) as response:
                fleet = json.load(response)
                positions = fleet["positions"]
                alerts = fleet.get("alerts", [])
                if not isinstance(positions, list) or not isinstance(alerts, list):
                    raise ValueError("lista inválida")
        except (URLError, OSError, ValueError, KeyError, TypeError):
            with database(self.server.db) as connection:
                cached = connection.execute("SELECT body, fetched FROM snapshot WHERE id=1").fetchone()
            if cached is None:
                return self.reply(503, {"error": "ingestão indisponível e consulta sem cópia local"})
            snapshot = json.loads(cached[0])
            if isinstance(snapshot, list):
                snapshot = {"positions": snapshot, "alerts": []}
            return self.reply(200, {
                **snapshot,
                "source": "cache",
                "fetched_at": cached[1],
                "cache_age_seconds": round(max(0, time.time() - cached[1]), 3),
            })
        with database(self.server.db) as connection:
            connection.execute(
                """INSERT INTO snapshot VALUES (1, ?, ?)
                ON CONFLICT(id) DO UPDATE SET body=excluded.body, fetched=excluded.fetched
                WHERE excluded.fetched > snapshot.fetched""",
                (json.dumps({"positions": positions, "alerts": alerts}), requested_at),
            )
        return self.reply(200, {"positions": positions, "alerts": alerts, "source": "live", "fetched_at": requested_at})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("role", choices=("ingest", "query"))
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, required=True)
    parser.add_argument("--db", type=Path, required=True)
    parser.add_argument("--upstream", default="http://127.0.0.1:8001")
    args = parser.parse_args()
    token = os.environ.get("TRACKER_TOKEN", "")
    if args.role == "ingest" and len(token) < 24:
        parser.error("configure TRACKER_TOKEN com pelo menos 24 caracteres")
    args.db.parent.mkdir(parents=True, exist_ok=True)
    with database(args.db) as connection:
        connection.execute("PRAGMA journal_mode=WAL")
        if args.role == "ingest":
            connection.execute("""CREATE TABLE IF NOT EXISTS positions (
                vehicle TEXT PRIMARY KEY, route TEXT NOT NULL, latitude REAL NOT NULL,
                longitude REAL NOT NULL, timestamp INTEGER NOT NULL
            )""")
            connection.execute("""CREATE TABLE IF NOT EXISTS alerts (
                id TEXT PRIMARY KEY, created INTEGER NOT NULL, body TEXT NOT NULL
            )""")
        else:
            connection.execute("""CREATE TABLE IF NOT EXISTS snapshot (
                id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL, fetched REAL NOT NULL
            )""")
    with ThreadingHTTPServer((args.bind, args.port), Handler) as server:
        server.role = args.role
        server.db = args.db
        server.upstream = args.upstream.rstrip("/")
        server.authorization = ("Bearer " + token).encode()
        server.serve_forever()


if __name__ == "__main__":
    main()
