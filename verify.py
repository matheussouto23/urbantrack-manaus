import json
import os
import socket
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


TOKEN = "token-exclusivo-da-suite-local"


def free_port():
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        return listener.getsockname()[1]


def request(port, path, data=None, token=None):
    headers = {}
    if token:
        headers["Authorization"] = "Bearer " + token
    if data is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(data).encode()
    req = Request(f"http://127.0.0.1:{port}{path}", data=data, headers=headers)
    try:
        with urlopen(req, timeout=8) as response:
            return response.status, json.load(response)
    except HTTPError as response:
        with response:
            return response.code, json.load(response)


def start(stack, directory, role, port, upstream):
    log = stack.enter_context(open(Path(directory) / f"{role}.log", "a+", encoding="utf-8"))
    process = subprocess.Popen(
        [sys.executable, str(Path(__file__).with_name("service.py")), role,
         "--port", str(port), "--db", str(Path(directory) / f"{role}.sqlite3"),
         "--upstream", f"http://127.0.0.1:{upstream}"],
        env={**os.environ, "TRACKER_TOKEN": TOKEN},
        stdout=log, stderr=log,
    )
    stack.callback(stop, process)
    deadline = time.monotonic() + 8
    while process.poll() is None and time.monotonic() < deadline:
        try:
            if request(port, "/health")[0] == 200:
                return process
        except (URLError, OSError):
            pass
        time.sleep(0.05)
    log.seek(0)
    raise RuntimeError(f"{role} não iniciou: {log.read()}")


def stop(process):
    if process.poll() is None:
        process.kill()
        process.wait(timeout=5)


def expect(actual, expected):
    if actual != expected:
        raise AssertionError(f"esperado {expected!r}, recebido {actual!r}")


def main():
    ingest = free_port()
    query = free_port()
    while query == ingest:
        query = free_port()
    with tempfile.TemporaryDirectory() as directory, ExitStack() as stack:
        reader = start(stack, directory, "query", query, ingest)
        expect(request(query, "/positions")[0], 503)
        writer = start(stack, directory, "ingest", ingest, ingest)
        event = dict(vehicle="bus-01", route="linha-10", latitude=-23.55,
                     longitude=-46.63, timestamp=int(time.time()))
        expect(request(ingest, "/positions", event)[0], 401)
        expect(request(ingest, "/positions", dict(event, latitude=100), TOKEN)[0], 400)
        expect(request(ingest, "/positions", event, TOKEN), (200, {"updated": True}))
        expect(request(ingest, "/positions", event, TOKEN), (200, {"updated": False}))
        expect(request(ingest, "/positions", dict(event, timestamp=event["timestamp"] - 1), TOKEN),
               (200, {"updated": False}))
        event = dict(event, latitude=-23.54, timestamp=event["timestamp"] + 1)
        expect(request(ingest, "/positions", event, TOKEN), (200, {"updated": True}))
        status, body = request(query, "/positions")
        expect((status, body["source"], body["positions"]), (200, "live", [event]))
        alert = dict(event, kind="collision", note="Colisao na via")
        expect(request(ingest, "/alerts", alert)[0], 401)
        expect(request(ingest, "/alerts", dict(alert, kind="invalid"), TOKEN)[0], 400)
        status, published = request(ingest, "/alerts", alert, TOKEN)
        expect(status, 201)
        expect(request(query, "/positions")[1]["alerts"], [published])
        print("Funcional: autenticação, validação, duplicata, ordem, consulta e ocorrencias OK")

        def measure(_):
            started = time.perf_counter()
            status, body = request(query, "/positions")
            expect((status, body["source"], body["positions"]), (200, "live", [event]))
            return (time.perf_counter() - started) * 1000

        count = 200
        started = time.perf_counter()
        with ThreadPoolExecutor(max_workers=5) as pool:
            samples = sorted(pool.map(measure, range(count)))
        elapsed = time.perf_counter() - started
        print(f"Desempenho local: {count}/{count} consultas, 5 clientes, "
              f"{count / elapsed:.1f} req/s, p50 {samples[99]:.2f} ms, p95 {samples[189]:.2f} ms")

        stop(writer)
        status, body = request(query, "/positions")
        expect((status, body["source"], body["positions"]), (200, "cache", [event]))
        expect(body["alerts"], [published])
        stop(reader)
        start(stack, directory, "query", query, ingest)
        status, body = request(query, "/positions")
        expect((status, body["source"], body["positions"]), (200, "cache", [event]))
        expect(body["alerts"], [published])
        start(stack, directory, "ingest", ingest, ingest)
        status, body = request(query, "/positions")
        expect((status, body["source"], body["positions"]), (200, "live", [event]))
        expect(body["alerts"], [published])
        print("Falhas: cache após queda da ingestão e reinício da consulta, recuperação e persistência OK")


if __name__ == "__main__":
    main()
