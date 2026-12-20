import torch

from policy.judge import VERDICTS
from policy.observation import JOINTS, SECONDS

TOP = torch.tensor([limit["velocity"] for limit in JOINTS]) * SECONDS


def score(weights, verdict, cut, weighed, before, change, last_change):
    """Each copy's score for its tick, part by part (D347). Progress earns its weight a metre of the judge's distance
    come nearer and loses as much moving away, so a stage sums to the distance covered; it earns nothing on the tick
    of the grip, when the distance turns from the pad's to the case's spot, or when either distance isn't measured.
    Done and failed end the job; time is spent every tick, a cut tick costs its weight, and jerk is the change's change
    over a tick's top move, squared and summed over the joints."""
    counts = before["measured"] & weighed["measured"] & ~weighed["gripped"]
    return {
        "progress": weights["progress"] * torch.where(counts, before["now"] - weighed["now"], 0),
        "done": weights["done"] * (verdict == VERDICTS.index("done")).to(change.dtype),
        "failed": weights["failed"] * (verdict == VERDICTS.index("failed")).to(change.dtype),
        "time": torch.full(verdict.shape, weights["time"], dtype=change.dtype),
        "cut": weights["cut"] * cut.to(change.dtype),
        "jerk": weights["jerk"] * (((change - last_change) / TOP.to(change.dtype)) ** 2).sum(-1),
    }
