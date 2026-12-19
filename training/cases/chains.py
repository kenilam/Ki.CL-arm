import torch

from cases.judge import ORIGIN, pairs
from cases.suction import BLANK, point, turn
from policy.observation import STAGES
from policy.suction import EVENTS


def reading(readings, goals, ids, longest, dtype):
    """One tick of a group's chains, each chain's reading as the halves take it."""
    placed = [one["goal"] or BLANK for one in readings]
    seen = [{id for sensor in one["sensors"] for id in sensor["seen"]} for one in readings]
    return {
        "joints": torch.tensor([one["joints"] for one in readings], dtype=dtype),
        "speeds": torch.tensor([one["speeds"] for one in readings], dtype=dtype),
        "pad_at": torch.tensor([point(one["pad"]["at"]) for one in readings], dtype=dtype),
        "pad_quaternion": torch.tensor([turn(one["pad"]["quaternion"]) for one in readings], dtype=dtype),
        "vacuum": torch.tensor([one["vacuum"] for one in readings], dtype=dtype),
        "holding": torch.tensor([one["holding"] is not None for one in readings]),
        "held": torch.tensor([r["holding"] is not None and r["holding"] == g["case"] for r, g in zip(readings, goals)]),
        "placed": torch.tensor([one["goal"] is not None for one in readings]),
        "placed_at": torch.tensor([point(one["at"]) for one in placed], dtype=dtype),
        "placed_quaternion": torch.tensor([turn(one["quaternion"]) for one in placed], dtype=dtype),
        "placed_size": torch.tensor([one["size"] for one in placed], dtype=dtype),
        "contacts": torch.tensor([pairs(one["contacts"], longest) for one in readings]).reshape(len(readings), longest, 2),
        "seen": torch.tensor([[id in one for id in ids] for one in seen], dtype=torch.bool).reshape(len(readings), len(ids)),
        "distances": torch.tensor([[d for s in one["sensors"] for d in s["distances"]] for one in readings], dtype=dtype),
        "heights": torch.tensor([one["heights"] for one in readings], dtype=dtype),
    }


def goal(goals, ids, dtype):
    """One tick of a group's chains, each chain's goal as the halves take it."""
    spots = [one["spot"] or {**BLANK, "yaw": 0} for one in goals]
    return {
        "stage": torch.tensor([STAGES.index(one["stage"]) for one in goals]),
        "case": torch.tensor([one["case"] is not None for one in goals]),
        "known": torch.tensor([[id in one["known"] for id in ids] for one in goals], dtype=torch.bool).reshape(len(goals), len(ids)),
        "spot": torch.tensor([one["spot"] is not None for one in goals]),
        "spot_at": torch.tensor([point(one["at"]) for one in spots], dtype=dtype),
        "spot_size": torch.tensor([one["size"] for one in spots], dtype=dtype),
        "spot_yaw": torch.tensor([one["yaw"] for one in spots], dtype=dtype),
    }


def carried(chains, dtype):
    """What each of a group's chains carries into its first tick."""
    given = [one["carried"] for one in chains]
    judged = [one["judged"] for one in given]
    last = [one["last"] or {"pad": BLANK, "goal": None} for one in judged]

    def numbers(values):
        return torch.tensor(values, dtype=dtype)

    return {
        "seconds": numbers([one["seconds"] for one in judged]),
        "has_best": torch.tensor([one["best"] is not None for one in judged]),
        "best": numbers([one["best"] or 0 for one in judged]),
        "since": numbers([one["since"] for one in judged]),
        "picked": torch.tensor([one["picked"] is not None for one in judged]),
        "picked_at": numbers([point(one["picked"] or ORIGIN) for one in judged]),
        "last": torch.tensor([one["last"] is not None for one in judged]),
        "last_pad_at": numbers([point(one["pad"]["at"]) for one in last]),
        "last_pad_quaternion": numbers([turn(one["pad"]["quaternion"]) for one in last]),
        "last_goal": torch.tensor([one["goal"] is not None for one in last]),
        "last_goal_at": numbers([point((one["goal"] or BLANK)["at"]) for one in last]),
        "last_goal_quaternion": numbers([turn((one["goal"] or BLANK)["quaternion"]) for one in last]),
        "target": numbers([one["target"] for one in given]),
        "change": numbers([one["change"] for one in given]),
        "open": torch.tensor([one["open"] for one in given]),
        "event": torch.tensor([EVENTS.index(one["event"]) for one in given]),
        "vacuum": numbers([one["vacuum"] for one in given]),
    }
