import argparse
import json
import time

from agent.collector import COLLECTORS, collect
from agent.sender import send


def main():
    parser = argparse.ArgumentParser(description="Smart Computer Lab agent")
    parser.add_argument("--section", choices=["all", *COLLECTORS], default="all")
    parser.add_argument("--watch", action="store_true", help="Repeat monitoring")
    parser.add_argument("--interval", type=float, default=10, help="Seconds between snapshots")
    parser.add_argument("--url", help="Optional backend URL to receive JSON snapshots")
    args = parser.parse_args()
    if args.interval <= 0:
        parser.error("--interval must be positive")
    try:
        while True:
            snapshot = collect(args.section)
            print(json.dumps(snapshot, indent=2), flush=True)
            if args.url:
                try:
                    send(args.url, snapshot)
                except Exception as exc:
                    print(f"Send failed: {exc}", flush=True)
            if not args.watch:
                break
            time.sleep(args.interval)
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
