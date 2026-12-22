import torch

from policy.axes import axes
from policy.boxes import apart, askew, between, height, near
from policy.numbers import NUMBERS
from policy.suction import EVENTS, link

KINDS = ["pad", "arm", "carried", "goal", "pile", "obstacle", "walker"]
VERDICTS = [None, "done", "failed"]
REASONS = [None, "touch", "seen", "missed", "dropped", "late", "stalled"]
JUDGE = NUMBERS["judge"]


def point(value, like):
    return torch.tensor([value["x"], value["y"], value["z"]], dtype=like.dtype)


def touched(contacts, settling):
    """Whether each world's arm, or the case it carries, touches what it shouldn't (D173, D275), its contacts as
    pairs of indices into KINDS, -1 padding, as our engine's touched."""
    def has(*names):
        return torch.stack([contacts == KINDS.index(name) for name in names]).any(0).any(-1)

    own = has("pad", "arm", "carried")
    pad = has("pad") & has("carried", "goal")
    settled = settling.unsqueeze(-1) & has("carried") & has("pile", "goal")
    return (own & ~pad & ~settled).any(-1)


def dropped(contacts, event):
    """Whether each world's valve let its goal's case go with nothing under it (D393), as our engine's dropped."""
    on = (contacts == KINDS.index("goal")).any(-1) & (contacts == KINDS.index("pile")).any(-1)
    return (event == EVENTS.index("release")) & ~on.any(-1)


def moved(at, quaternion, before_at, before_quaternion):
    return {"distance": (at - before_at).norm(dim=-1), "turn": apart(quaternion, before_quaternion)}


def weigh(g):
    """Every number each world's judge holds against its bars, as our engine's weigh; a number with nothing to
    weigh is left as it comes out, and the masks say which count."""
    seconds = g["seconds"] + NUMBERS["steps"] * NUMBERS["tick"]
    gripped = ~g["picked"] & g["held"]
    grip = gripped & g["placed"]
    picked = grip | g["picked"]
    picked_at = torch.where(grip.unsqueeze(-1), g["placed_at"], g["picked_at"])
    rest_at = point(NUMBERS["rest"]["at"], seconds)
    box = (g["placed_at"], g["placed_quaternion"], g["placed_size"])
    clear = near(g["pad_at"], *box)
    spot = (g["placed_at"] - g["spot_at"]).norm(dim=-1)
    rest = (g["pad_at"] - rest_at).norm(dim=-1)
    now = torch.where(~g["case"], rest, torch.where(picked, spot, clear))
    measured = ~g["case"] | (g["placed"] & (~picked | g["spot"]))
    bettered = measured & (~g["has_best"] | gripped | (now <= g["best"] - JUDGE["progress"]["margin"]))
    tall = height(g["placed_quaternion"], g["placed_size"])
    frame = axes(g["pad_quaternion"])
    return {
        "seconds": seconds, "gripped": gripped, "picked": picked, "picked_at": picked_at,
        "now": now, "measured": measured,
        "best": torch.where(bettered, now, g["best"]), "has_best": bettered | g["has_best"],
        "since": torch.where(bettered, seconds, g["since"]),
        "settle": torch.stack([(g["placed_at"] - at).norm(dim=-1) - tall for at in (picked_at, g["spot_at"])], -1),
        "settles": (g["holding"] & g["placed"]).unsqueeze(-1) & torch.stack([picked, g["spot"]], -1),
        "spot": spot,
        "askew": askew(g["spot_size"], g["spot_yaw"], g["placed_quaternion"], g["placed_size"]),
        "resting": moved(g["placed_at"], g["placed_quaternion"], g["last_goal_at"], g["last_goal_quaternion"]),
        "clear": clear,
        "rest": rest,
        "facing": torch.stack([
            between(link(frame, NUMBERS["tool"][name]), point(NUMBERS["rest"][name], seconds), either)
            for name, either in (("normal", False), ("across", True))
        ], -1),
        "still": moved(g["pad_at"], g["pad_quaternion"], g["last_pad_at"], g["last_pad_quaternion"]),
    }


def still(movement, there):
    shift = JUDGE["shift"]
    return there & (movement["distance"] <= shift["distance"]) & (movement["turn"] <= shift["turn"])


def done(g, w):
    """Whether each world's job is done (D250, D275, D294, D295), as our engine's done."""
    drift = JUDGE["drift"]
    rested = (w["rest"] <= drift["distance"]) & (w["facing"] <= drift["turn"]).all(-1) & still(w["still"], g["last"])
    set_down = (
        w["picked"] & ~g["holding"] & ~g["open"] & g["placed"] & g["spot"]
        & (w["spot"] <= drift["distance"]) & (w["askew"] <= drift["turn"])
        & still(w["resting"], g["last_goal"]) & (w["clear"] >= JUDGE["clear"])
    )
    return torch.where(g["case"], set_down, rested)


def judge(**given):
    """Each world's job judged (D267, D275), as our engine's judge: the verdict and reason as indices into VERDICTS
    and REASONS, and what it carries on, the best with a mask."""
    w = weigh(given)
    progress = JUDGE["progress"]
    settling = (w["settles"] & (w["settle"] <= 0)).any(-1)
    stops = torch.stack([
        touched(given["contacts"], settling),
        (given["seen"] & ~given["known"]).any(-1),
        given["event"] == EVENTS.index("missed"),
        dropped(given["contacts"], given["event"]),
    ], -1)
    finished = ~stops.any(-1) & done(given, w)
    reasons = torch.cat([
        stops,
        torch.stack([w["seconds"] >= progress["late"], w["seconds"] - w["since"] >= progress["seconds"]], -1)
        & ~finished.unsqueeze(-1),
    ], -1)
    failed = reasons.any(-1)
    verdict = torch.where(finished, 1, torch.where(failed, 2, 0))
    reason = torch.where(failed, reasons.int().argmax(-1) + 1, 0)
    return verdict, reason, w
