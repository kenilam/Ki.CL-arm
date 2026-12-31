import argparse
import json
from pathlib import Path

from loop.arguments import name

SETTINGS = json.loads((Path(__file__).parent / "settings.json").read_text())


def arguments(given=None):
    parser = argparse.ArgumentParser(prog="python -m rounds")
    parser.add_argument("--name", type=name, required=True)
    parser.add_argument("--set", required=True)
    parser.add_argument("--rounds", type=int, required=True)
    return {**vars(parser.parse_args(given)), "settings": SETTINGS}
