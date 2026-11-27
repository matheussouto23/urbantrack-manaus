import json
import math
import os
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def main():
    endpoint = os.getenv("TRACK_API", "http://localhost:8000") + "/positions"
    token = os.environ["TRACK_TOKEN"]
    for_position = 0
    pending = None
    retry = 1
    while True:
        if pending is None:
            vehicle = for_position % 3
            phase = for_position // 3 / 10 + vehicle
            pending = json.dumps({
                "vehicle": f"SIM-{vehicle + 1}",
                "route": f"DEMO-{vehicle + 1}",
                "lat": -3.119 + 0.018 * math.sin(phase),
                "lon": -60.022 + 0.022 * math.cos(phase),
                "observed_at": time.time(),
            }).encode()
        req = Request(endpoint, pending, {
            "Authorization": f"Bearer {token}", "Content-Type": "application/json",
        }, method="POST")
        try:
            with urlopen(req, timeout=3) as response:
                response.read()
        except HTTPError as exc:
            exc.close()
            if 400 <= exc.code < 500 and exc.code != 429:
                raise SystemExit(f"API recusou a posição (HTTP {exc.code}).")
            print(f"API indisponível (HTTP {exc.code}); nova tentativa em {retry}s.", flush=True)
        except (URLError, TimeoutError, OSError) as exc:
            print(f"Falha de rede ({exc}); nova tentativa em {retry}s.", flush=True)
        else:
            pending = None
            retry = 1
            for_position += 1
            time.sleep(1)
            continue
        time.sleep(retry)
        retry = min(retry * 2, 8)


if __name__ == "__main__":
    main()
