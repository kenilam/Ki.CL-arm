import torch

from policy.judge import VERDICTS, still
from policy.observation import JOINTS, SECONDS

MOST = torch.tensor([limit["acceleration"] for limit in JOINTS]) * SECONDS ** 2


def accelerated(change, last_change):
    """Each joint's acceleration let through on a tick, over its cap (D377)."""
    return (change - last_change) / MOST.to(change.dtype)


def rested(reading, goal, carried, weighed):
    """Whether each copy's case, picked and let go with the valve shut, rests on this tick, by the judge's own test
    of a case at rest (D275)."""
    return (weighed["picked"] & ~reading["holding"] & ~carried["open"] & reading["placed"] & goal["spot"]
            & still(weighed["resting"], carried["last_goal"]))


def score(weights, verdict, cut, weighed, before, held, acceleration, last_acceleration, rests):
    """Each copy's score for its tick, part by part (D347). Progress earns its weight a metre of the judge's distance
    come nearer and loses as much moving away, so a stage sums to the distance covered; it earns nothing on the tick
    of the grip, when the distance turns from the pad's to the case's spot, when either distance isn't measured, or
    after the pick on a tick the case isn't `held`, so a case let go earns nothing as it falls (D393).
    Done and failed end the job; time is spent every tick, a cut tick costs its weight, and jerk is the acceleration
    let through on the tick less the one on the tick before, each over the cap, squared and summed over the joints
    (D377). Placing is paid on the tick a job's released case first `rests`: its weight with the case's centre on its
    spot's, falling evenly to nothing at `reach` metres from it (D393)."""
    counts = before["measured"] & weighed["measured"] & ~weighed["gripped"] & (~weighed["picked"] | held)
    return {
        "progress": weights["progress"] * torch.where(counts, before["now"] - weighed["now"], 0),
        "done": weights["done"] * (verdict == VERDICTS.index("done")).to(acceleration.dtype),
        "failed": weights["failed"] * (verdict == VERDICTS.index("failed")).to(acceleration.dtype),
        "placing": weights["placing"] * torch.where(rests, (1 - weighed["spot"] / weights["reach"]).clamp(min=0), 0),
        "time": torch.full(verdict.shape, weights["time"], dtype=acceleration.dtype),
        "cut": weights["cut"] * cut.to(acceleration.dtype),
        "jerk": weights["jerk"] * ((acceleration - last_acceleration) ** 2).sum(-1),
    }
