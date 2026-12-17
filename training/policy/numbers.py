import json
from pathlib import Path

# Every number the parts use, as our engine wrote it (D276); nothing here is set by hand.
NUMBERS = json.loads((Path(__file__).parents[1] / "arm" / "numbers.json").read_text())
