import torch

from policy.axes import axes
from policy.numbers import NUMBERS
from policy.observation.heading import OBSERVATION, heading, point, turned

STAGES = ["case", "carrying", "rest"]


def goal(pad_at, facing, stage, placed, placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw):
    """Each world's goal, 24 numbers (D268, D298, D299, D300, D384), as our engine's goal."""
    def offset(at):
        return (at - pad_at) / OBSERVATION["place"]

    def against(yaw):
        return turned(yaw - facing)

    rest = heading(point(NUMBERS["rest"]["across"], pad_at)).expand_as(facing)
    box = torch.cat([
        offset(placed_at), against(heading(axes(placed_quaternion)[:, 0])), placed_size / OBSERVATION["size"],
    ], -1)
    left = ((spot_at - placed_at) / OBSERVATION["offset"]).clamp(-1, 1)
    return torch.cat([
        torch.nn.functional.one_hot(stage, len(STAGES)).to(pad_at.dtype),
        torch.where(placed.unsqueeze(-1), box, 0),
        torch.where(spot.unsqueeze(-1), torch.cat([offset(spot_at), against(spot_yaw)], -1), 0),
        offset(point(NUMBERS["rest"]["at"], pad_at)), against(rest),
        torch.where((placed & spot).unsqueeze(-1), left, 0),
    ], -1)
