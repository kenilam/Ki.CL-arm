import torch

from policy.suction import clearance

BLANK = {"size": [1, 1, 1], "at": {"x": 0, "y": 0, "z": 0}, "quaternion": {"x": 0, "y": 0, "z": 0, "w": 1}}


def point(value):
    return [value["x"], value["y"], value["z"]]


def turn(value):
    return [value["x"], value["y"], value["z"], value["w"]]


def tensors(inputs, dtype):
    """Suction's inputs as the mirror takes them, one world each; a missing goal stands in as a blank case."""
    goals = [one["goal"] or BLANK for one in inputs]
    return {
        "vacuum": torch.tensor([one["vacuum"] for one in inputs], dtype=dtype),
        "open": torch.tensor([one["open"] for one in inputs]),
        "holding": torch.tensor([one["holding"] for one in inputs]),
        "pad_at": torch.tensor([point(one["pad"]["at"]) for one in inputs], dtype=dtype),
        "pad_quaternion": torch.tensor([turn(one["pad"]["quaternion"]) for one in inputs], dtype=dtype),
        "goal": torch.tensor([one["goal"] is not None for one in inputs]),
        "goal_at": torch.tensor([point(goal["at"]) for goal in goals], dtype=dtype),
        "goal_quaternion": torch.tensor([turn(goal["quaternion"]) for goal in goals], dtype=dtype),
        "goal_size": torch.tensor([goal["size"] for goal in goals], dtype=dtype),
    }


def quantities(given):
    """What suction's tolerance is measured on, named as our engine's bars: the vacuum number and, with a goal, the clearance."""
    room = clearance(given["pad_at"], given["pad_quaternion"], given["goal_at"], given["goal_quaternion"], given["goal_size"])
    return {"vacuum": given["vacuum"], "clearance": torch.where(given["goal"], room, 0)}
