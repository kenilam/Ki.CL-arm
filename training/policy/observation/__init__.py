import torch

from policy.axes import axes
from policy.numbers import NUMBERS
from policy.observation.goal import STAGES, goal
from policy.observation.heading import OBSERVATION, flat, heading, turned
from policy.observation.own import JOINTS, SECONDS, own
from policy.suction import link

__all__ = ["JOINTS", "OBSERVATION", "SECONDS", "STAGES", "flat", "heading", "observe", "rays", "turned"]


def observe(joints, speeds, pad_at, pad_quaternion, vacuum, holding, slow, change, last_vacuum, stage, placed,
            placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw):
    """What each world's policy reads before the rays, 50 numbers for the `arm` model, as our engine's observe."""
    facing = heading(link(axes(pad_quaternion), NUMBERS["tool"]["across"]))
    return torch.cat([
        own(joints, speeds, pad_at, facing, vacuum, holding, slow, change, last_vacuum),
        goal(pad_at, facing, stage, placed, placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw),
    ], -1)


def rays(distances, heights):
    """Each world's sensor distances over their range, then its heights over the pad's highest reach hand down."""
    return torch.cat([distances / OBSERVATION["range"], heights / NUMBERS["heights"]["scale"]], -1)
