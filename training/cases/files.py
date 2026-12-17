import json
from pathlib import Path

FOLDER = Path(__file__).parents[1] / "arm" / "cases"
CANDIDATES = Path(__file__).parents[1] / ".candidates"


def committed(name):
    return json.loads((FOLDER / f"{name}.json").read_text())


def tolerances():
    return json.loads((FOLDER / "tolerances.json").read_text())
