import argparse
import json
import math
import os
import time
from urllib.error import URLError
from urllib.request import Request, urlopen


def main():
    parser = argparse.ArgumentParser(description="Envia posições sintéticas de dois ônibus")
    parser.add_argument("--url", default="http://127.0.0.1:8001")
    parser.add_argument("--steps", type=int, default=15)
    args = parser.parse_args()
    if args.steps < 1:
        parser.error("--steps deve ser positivo")
    token = os.environ.get("TRACKER_TOKEN")
    if not token:
        parser.error("configure TRACKER_TOKEN")
    for step in range(args.steps):
        timestamp = int(time.time())
        for index in range(2):
            phase = step / 5 + index
            payload = {
                "vehicle": f"demo-{index + 1}",
                "route": f"linha-demo-{index + 1}",
                "latitude": -23.55 + math.sin(phase) * 0.01,
                "longitude": -46.63 + math.cos(phase) * 0.01,
                "timestamp": timestamp,
            }
            request = Request(
                args.url.rstrip("/") + "/positions", json.dumps(payload).encode(),
                {"Authorization": "Bearer " + token, "Content-Type": "application/json"},
            )
            try:
                with urlopen(request, timeout=3) as response:
                    status = json.load(response)
            except URLError as error:
                parser.exit(1, f"Falha ao enviar {payload['vehicle']}: {error}\n")
            print(payload["vehicle"], timestamp, status, flush=True)
        if step + 1 < args.steps:
            time.sleep(1)


if __name__ == "__main__":
    main()
