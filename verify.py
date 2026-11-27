"""Testes de integração no Docker Compose com TRACK_TOKEN já configurado."""
import concurrent.futures
import json
import os
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE = "http://127.0.0.1:8000"
TOKEN = os.environ["TRACK_TOKEN"]


def call(path, payload=None, token=None, timeout=3):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    data = json.dumps(payload).encode() if payload is not None else None
    try:
        with urlopen(Request(BASE + path, data, headers), timeout=timeout) as response:
            return response.status, json.load(response)
    except HTTPError as response:
        with response:
            return response.code, json.load(response)


def wait_for(check, timeout=25):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            if check():
                return
        except (URLError, OSError):
            pass
        time.sleep(0.2)
    raise AssertionError("Condição não atingida no prazo")


def compose(*args):
    subprocess.run(["docker", "compose", *args], check=True)


def main():
    wait_for(lambda: call("/health")[0] == 200)
    wait_for(lambda: any(row["vehicle"] == "SIM-1" for row in call("/vehicles")[1]))
    position = dict(vehicle="TESTE", route="T1", lat=-3.1, lon=-60.0, observed_at=time.time())
    assert call("/positions", position)[0] == 401
    assert call("/positions", dict(position, lat=91), TOKEN)[0] == 400
    assert call("/positions", position, TOKEN)[0] == 201
    assert call("/positions", position, TOKEN)[0] == 200
    assert call("/positions", dict(position, route="T2"), TOKEN)[0] == 409
    assert call("/positions", dict(position, observed_at=position["observed_at"] - 30), TOKEN)[0] == 201
    assert next(row for row in call("/vehicles")[1] if row["vehicle"] == "TESTE")["observed_at"] == position["observed_at"]
    print("Funcional: autenticação, validação, inserção, duplicação, conflito e ordenação OK", flush=True)

    def measure(_):
        start = time.perf_counter()
        status, _ = call("/vehicles", timeout=10)
        assert status == 200
        return (time.perf_counter() - start) * 1000

    start = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        latencies = sorted(pool.map(measure, range(200)))
    duration = time.perf_counter() - start
    print(f"Carga: 200/200 HTTP 200, {200 / duration:.1f} req/s, "
          f"p50={latencies[99]:.1f} ms, p95={latencies[189]:.1f} ms", flush=True)

    try:
        compose("stop", "api")
        try:
            call("/health", timeout=1)
        except (URLError, OSError):
            pass
        else:
            raise AssertionError("API respondeu após parada")
        time.sleep(3)
        outage_end = time.time()
    finally:
        compose("up", "-d", "--force-recreate", "api")
    wait_for(lambda: call("/health")[0] == 200)
    assert next(row for row in call("/vehicles")[1] if row["vehicle"] == "TESTE")["observed_at"] == position["observed_at"]
    wait_for(lambda: any(row["vehicle"].startswith("SIM-") and row["observed_at"] > outage_end
                         for row in call("/vehicles")[1]))
    print("Falha: parada detectada, API recriada, dados preservados e ingestão retomada", flush=True)


if __name__ == "__main__":
    main()
