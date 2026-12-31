import numpy as np

from policy.numbers import NUMBERS
from policy.observation import SECONDS

NAMES = [joint["name"] for joint in NUMBERS["joints"] if joint["type"] != "fixed"]


def point(values):
    return dict(zip("xyz", map(float, values)))


def spin(before, after):
    """How fast a case turned from one turn to the next a tick later, about the arm's axes."""
    a, b = np.asarray(before, float), np.asarray(after, float)
    turned = a[3] * b[:3] - b[3] * a[:3] - np.cross(b[:3], a[:3])
    return 2 * turned * (1 if a @ b >= 0 else -1) / SECONDS


def state(cell, before, now, tick):
    """Where a copy stood `tick` ticks into its job on `cell`, as a cell the engine can start from (D447): its arm and
    motors as they were, and its case where it was, moving as it moved over the tick before."""
    case, held = cell["goal"]["case"], bool(now["holding"])
    velocities = [float(change) / SECONDS for change in now["change"]]
    moved = {
        "at": point(now["placed_at"]), "quaternion": dict(zip("xyzw", map(float, now["placed_quaternion"]))),
        "velocity": point((now["placed_at"] - before["placed_at"]) / SECONDS),
        "spin": point(spin(before["placed_quaternion"], now["placed_quaternion"])),
    }
    return {
        **cell, "picked": point(now["picked_at"]), "moving": cell["moving"][tick:],
        "arm": {
            "joints": now["joints"].tolist(), "speeds": now["speeds"].tolist(), "vacuum": int(held),
            "holding": case if held else None,
            "drive": {"joints": {**dict(zip(NAMES, now["target"].tolist())), "grip": int(held)},
                      "velocity": {**dict(zip(NAMES, velocities)), "grip": 0}, "goal": None},
        },
        "world": {**cell["world"], "cases": [{**one, **moved} if one["id"] == case else one
                                             for one in cell["world"]["cases"]]},
    }


def reached(cells, moments, ticks, settings, generator):
    """Up to `states` states from each job a copy played, drawn from its first `ticks` ticks (D441). One that let its
    case go outside the done test's distance is left out: nothing the rules arm does from there sets it down."""
    states = []
    for at, cell in enumerate(cells):
        spot = np.array([cell["goal"]["spot"]["at"][axis] for axis in "xyz"])
        last = min(ticks[at] - 1, settings["ticks"])
        for tick in generator.choice(np.arange(1, last + 1), min(settings["states"], last), replace=False):
            before, now = ({key: value[at] for key, value in moments[one].items()} for one in (tick - 1, tick))
            off = np.linalg.norm(now["placed_at"] - spot)
            if now["holding"] or off <= NUMBERS["judge"]["drift"]["distance"]:
                states.append(state(cell, before, now, int(tick)))
    return states
