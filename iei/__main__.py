"""CLI: python -m iei scenarios/global_illustration.json"""
import argparse
import json
from pathlib import Path
from .ledger import compute


def main():
    parser = argparse.ArgumentParser(description="Illustrative resource arithmetic (not a feasibility assessment)")
    parser.add_argument("scenario", type=Path)
    args = parser.parse_args()
    try:
        result = compute(json.loads(args.scenario.read_text(encoding="utf-8")))
        print(json.dumps(result, indent=2, allow_nan=False, sort_keys=True))
    except (OSError, ValueError) as exc:
        parser.exit(2, f"error: {exc}\n")


if __name__ == "__main__":
    main()
