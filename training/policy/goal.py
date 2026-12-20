import numpy as np
import torch

from policy.observation import STAGES

NOWHERE = {"at": {"x": 0, "y": 0, "z": 0}, "size": [1, 1, 1], "yaw": 0}


def goal(goals, known, dtype):
    """Each copy's goal as the tick's halves take it, from the goal its cell or case holds (D292), with `known`
    marking, copy by copy, which of the bodies its sensors see its plan knew of."""
    spots = [one["spot"] or NOWHERE for one in goals]
    return {
        "stage": torch.tensor([STAGES.index(one["stage"]) for one in goals]),
        "case": torch.tensor([one["case"] is not None for one in goals]),
        "known": torch.tensor(np.array(known, bool).reshape(len(goals), -1)),
        "spot": torch.tensor([one["spot"] is not None for one in goals]),
        "spot_at": torch.tensor([[spot["at"][axis] for axis in "xyz"] for spot in spots], dtype=dtype),
        "spot_size": torch.tensor([spot["size"] for spot in spots], dtype=dtype),
        "spot_yaw": torch.tensor([spot["yaw"] for spot in spots], dtype=dtype),
    }
