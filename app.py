"""VibeCheck command line.

Usage:
    python app.py --sample weather
    python app.py --sample decorator --mode fixed
    python app.py --file my_script.py
    python app.py --reset            # clear saved chat history

For the web app, run: python server.py
"""

import argparse
import os
import sys
from pathlib import Path

from agent import reset_history, run_vibecheck
from samples import SAMPLES


def main() -> None:
    parser = argparse.ArgumentParser(description="VibeCheck: understand your vibe-coded code")
    parser.add_argument("--mode", choices=["buggy", "fixed"],
                        default=os.getenv("VIBECHECK_MODE", "buggy"))
    parser.add_argument("--sample", choices=list(SAMPLES), help="use a built-in demo snippet")
    parser.add_argument("--file", help="path to a .py file to explain")
    parser.add_argument("--reset", action="store_true", help="clear saved chat history")
    args = parser.parse_args()

    if args.reset:
        reset_history()
        print("History cleared.")
        return

    if args.file:
        code, source = Path(args.file).read_text(), Path(args.file).name
    elif args.sample:
        code, source = SAMPLES[args.sample], args.sample
    else:
        print("Paste your code, then press Ctrl+D (Ctrl+Z then Enter on Windows):")
        code, source = sys.stdin.read(), "pasted"

    result = run_vibecheck(code, args.mode, source)

    print("\n" + "=" * 60)
    print(result["answer"])
    print("=" * 60)
    print(f"mode: {result['mode']} | messages sent: {result['messages_sent']} | "
          f"tokens this run: {result['tokens']} | time: {result['seconds']}s")
    if result["trace_url"]:
        print(f"trace: {result['trace_url']}")


if __name__ == "__main__":
    main()
