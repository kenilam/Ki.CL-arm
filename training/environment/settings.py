import json
from pathlib import Path

# A run's committed settings (D357): the score's weights, the ladder with its tests, the ranges, the delay, the share of jobs
# that start slow (D368), what the judging network reads, the loop's own values and the run's size; `l4` runs them as
# they are, and the other profiles change a few for a run on the CPU (D365).
ROOT = Path(__file__).parents[1]
SETTINGS = json.loads((ROOT / "settings.json").read_text())
PROFILES = json.loads((ROOT / "profiles.json").read_text())
