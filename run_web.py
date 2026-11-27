import argparse
import os
import secrets
import subprocess
import sys
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


def main():
    parser = argparse.ArgumentParser(description="Inicia o UrbanTrack localmente")
    parser.add_argument("--demo", action="store_true", help="movimenta os três ônibus virtuais")
    parser.add_argument("--data-dir", type=Path, default=Path("data"))
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    vite = root / "node_modules" / "vite" / "bin" / "vite.js"
    if not vite.exists():
        parser.error("execute pnpm install primeiro")
    token = os.environ.get("TRACKER_TOKEN") or secrets.token_urlsafe(32)
    env = {**os.environ, "TRACKER_TOKEN": token}
    processes = []
    try:
        for role, port in (("ingest", 8001), ("query", 8000)):
            processes.append(subprocess.Popen(
                [sys.executable, "service.py", role, "--port", str(port),
                 "--db", str(args.data_dir / f"urbantrack-{role}.sqlite3")],
                cwd=root, env=env,
            ))
        for process, port in zip(processes, (8001, 8000)):
            for _ in range(30):
                if process.poll() is not None:
                    raise RuntimeError(f"Serviço na porta {port} encerrou durante a inicialização.")
                try:
                    with urlopen(f"http://127.0.0.1:{port}/health", timeout=0.35):
                        break
                except URLError:
                    time.sleep(0.15)
            else:
                raise RuntimeError(f"Serviço na porta {port} não respondeu.")
        if args.demo:
            processes.append(subprocess.Popen(["node", "web/demo.mjs"], cwd=root, env=env))
        print(f"Token local da área do motorista: {token}", flush=True)
        vite_process = subprocess.Popen(
            ["node", str(vite), "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
            cwd=root,
        )
        processes.append(vite_process)
        while all(process.poll() is None for process in processes):
            time.sleep(0.5)
        raise RuntimeError("Um dos processos do UrbanTrack encerrou.")
    except KeyboardInterrupt:
        pass
    finally:
        for process in reversed(processes):
            if process.poll() is None:
                process.terminate()
        for process in processes:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


if __name__ == "__main__":
    main()

