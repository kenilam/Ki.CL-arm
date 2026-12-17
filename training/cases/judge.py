import torch

from cases.suction import point, turn
from policy.judge import KINDS, JUDGE, weigh
from policy.suction import EVENTS

ORIGIN = {"x": 0, "y": 0, "z": 0}
LEVEL = {"x": 0, "y": 0, "z": 0, "w": 1}
BLANK = {"size": [1, 1, 1], "at": ORIGIN, "quaternion": LEVEL}


def pairs(contacts, longest):
    return [[KINDS.index(side["kind"]) for side in pair] for pair in contacts] + [[-1, -1]] * (longest - len(contacts))


def tensors(inputs, dtype):
    """The judge's inputs as the mirror takes them, one world each: a missing record stands in blank with a mask,
    the contacts as kinds padded with -1, and what the sensors saw and the goal knew as masks over every id."""
    readings, goals, judged = ([one[key] for one in inputs] for key in ("reading", "goal", "judged"))
    placed = [reading["goal"] or BLANK for reading in readings]
    spots = [goal["spot"] or {**BLANK, "yaw": 0} for goal in goals]
    last = [one["last"] or {"pad": BLANK, "goal": None} for one in judged]
    seen = [{id for sensor in reading["sensors"] for id in sensor["seen"]} for reading in readings]
    ids = sorted(set().union(*seen, *(goal["known"] for goal in goals)))
    longest = max(len(reading["contacts"]) for reading in readings)

    def numbers(values):
        return torch.tensor(values, dtype=dtype)

    def flags(values):
        return torch.tensor(values, dtype=torch.bool)

    return {
        "pad_at": numbers([point(reading["pad"]["at"]) for reading in readings]),
        "pad_quaternion": numbers([turn(reading["pad"]["quaternion"]) for reading in readings]),
        "holding": flags([reading["holding"] is not None for reading in readings]),
        "held": flags([r["holding"] is not None and r["holding"] == g["case"] for r, g in zip(readings, goals)]),
        "placed": flags([reading["goal"] is not None for reading in readings]),
        "placed_at": numbers([point(one["at"]) for one in placed]),
        "placed_quaternion": numbers([turn(one["quaternion"]) for one in placed]),
        "placed_size": numbers([one["size"] for one in placed]),
        "contacts": torch.tensor([pairs(reading["contacts"], longest) for reading in readings]).reshape(-1, longest, 2),
        "seen": flags([[id in one for id in ids] for one in seen]).reshape(-1, len(ids)),
        "known": flags([[id in goal["known"] for id in ids] for goal in goals]).reshape(-1, len(ids)),
        "case": flags([goal["case"] is not None for goal in goals]),
        "spot": flags([goal["spot"] is not None for goal in goals]),
        "spot_at": numbers([point(one["at"]) for one in spots]),
        "spot_size": numbers([one["size"] for one in spots]),
        "spot_yaw": numbers([one["yaw"] for one in spots]),
        "open": flags([one["open"] for one in inputs]),
        "event": torch.tensor([EVENTS.index(one["event"]) for one in inputs]),
        "seconds": numbers([one["seconds"] for one in judged]),
        "has_best": flags([one["best"] is not None for one in judged]),
        "best": numbers([one["best"] or 0 for one in judged]),
        "since": numbers([one["since"] for one in judged]),
        "picked": flags([one["picked"] is not None for one in judged]),
        "picked_at": numbers([point(one["picked"] or ORIGIN) for one in judged]),
        "last": flags([one["last"] is not None for one in judged]),
        "last_pad_at": numbers([point(one["pad"]["at"]) for one in last]),
        "last_pad_quaternion": numbers([turn(one["pad"]["quaternion"]) for one in last]),
        "last_goal": flags([one["goal"] is not None for one in last]),
        "last_goal_at": numbers([point((one["goal"] or BLANK)["at"]) for one in last]),
        "last_goal_quaternion": numbers([turn((one["goal"] or BLANK)["quaternion"]) for one in last]),
    }


def quantities(given):
    """What the judge's tolerance is measured on, named as our engine's bars, each 0 where it has nothing to weigh,
    with what it carries on: the time, the best, when it was set and where the case was picked up."""
    w = weigh(given)
    placed, spot = given["placed"], given["placed"] & given["spot"]

    def only(mask, values):
        return torch.where(mask.reshape(mask.shape + (1,) * (values.dim() - mask.dim())), values, 0)

    return {
        "progress": only(w["measured"] & given["has_best"] & ~w["gripped"],
                         w["now"] - given["best"] + JUDGE["progress"]["margin"]),
        "stalled": w["seconds"] - w["since"],
        "late": w["seconds"],
        "settle": only(w["settles"], w["settle"]),
        "spot": only(spot, w["spot"]),
        "askew": only(spot, w["askew"]),
        "resting": only(placed & given["last_goal"], w["resting"]["distance"]),
        "rested": only(placed & given["last_goal"], w["resting"]["turn"]),
        "clear": only(placed, w["clear"]),
        "rest": w["rest"],
        "facing": w["facing"],
        "still": only(given["last"], w["still"]["distance"]),
        "stilled": only(given["last"], w["still"]["turn"]),
        "best": only(w["has_best"], w["best"]),
        "since": w["since"],
        "picked": only(w["picked"], w["picked_at"]),
        "seconds": w["seconds"],
    }
