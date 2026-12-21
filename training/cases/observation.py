import torch

from cases.suction import BLANK, point, turn
from policy.axes import axes
from policy.numbers import NUMBERS
from policy.observation import OBSERVATION, STAGES, flat, observe
from policy.suction import link


def tensors(inputs, dtype):
    """The observation's inputs as the mirror takes them, one world each; a missing case or spot stands in blank."""
    readings = [one["reading"] for one in inputs]
    boxes = [reading["goal"] or BLANK for reading in readings]
    spots = [one["goal"]["spot"] or {"at": BLANK["at"], "yaw": 0} for one in inputs]

    def numbers(values):
        return torch.tensor(values, dtype=dtype)

    return {
        "joints": numbers([reading["joints"] for reading in readings]),
        "speeds": numbers([reading["speeds"] for reading in readings]),
        "pad_at": numbers([point(reading["pad"]["at"]) for reading in readings]),
        "pad_quaternion": numbers([turn(reading["pad"]["quaternion"]) for reading in readings]),
        "vacuum": numbers([reading["vacuum"] for reading in readings]),
        "holding": torch.tensor([reading["holding"] is not None for reading in readings]),
        "slow": torch.tensor([one["slow"] for one in inputs]),
        "change": numbers([one["last"]["change"] for one in inputs]),
        "last_vacuum": numbers([one["last"]["vacuum"] for one in inputs]),
        "stage": torch.tensor([STAGES.index(one["goal"]["stage"]) for one in inputs]),
        "placed": torch.tensor([reading["goal"] is not None for reading in readings]),
        "placed_at": numbers([point(box["at"]) for box in boxes]),
        "placed_quaternion": numbers([turn(box["quaternion"]) for box in boxes]),
        "placed_size": numbers([box["size"] for box in boxes]),
        "spot": torch.tensor([one["goal"]["spot"] is not None for one in inputs]),
        "spot_at": numbers([point(spot["at"]) for spot in spots]),
        "spot_yaw": numbers([spot["yaw"] for spot in spots]),
    }


def quantities(given):
    """What the observation's tolerance is measured on: its numbers, and, named as our engine's bars, how far the
    pad's across direction and the case's x axis laid flat are from having a heading."""
    return {
        "numbers": observe(**given),
        "pad": flat(link(axes(given["pad_quaternion"]), NUMBERS["tool"]["across"])) - OBSERVATION["flat"],
        "case": torch.where(given["placed"], flat(axes(given["placed_quaternion"])[:, 0]) - OBSERVATION["flat"], 0),
    }
