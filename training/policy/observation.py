import torch

from policy.axes import axes
from policy.numbers import NUMBERS
from policy.suction import link

OBSERVATION = NUMBERS["observation"]
SECONDS = NUMBERS["steps"] * NUMBERS["tick"]
JOINTS = [joint["limit"] for joint in NUMBERS["joints"] if joint["type"] != "fixed"]
STAGES = ["case", "carrying", "rest"]


def point(value, like):
    return torch.tensor([value["x"], value["y"], value["z"]], dtype=like.dtype)


def flat(direction):
    """How long each direction is laid flat, its vertical part dropped."""
    return torch.hypot(direction[..., 0], direction[..., 2])


def heading(direction):
    """Which way each direction points about the vertical, laid flat, 0 straight up or down (D298), as our engine's."""
    return torch.where(flat(direction) < OBSERVATION["flat"], 0, torch.atan2(-direction[..., 2], direction[..., 0]))


def turned(angle):
    times = NUMBERS["tool"]["symmetry"] * angle
    return torch.stack([torch.sin(times), torch.cos(times)], -1)


def own(joints, speeds, pad_at, facing, vacuum, holding, slow, change, last_vacuum):
    """Each world's own state, 26 numbers for the `arm` model (D268, D368), as our engine's own."""
    angles = [
        (2 * (joints[:, [index]] - limit["lower"]) / (limit["upper"] - limit["lower"]) - 1)
        if "lower" in limit
        else torch.stack([torch.sin(joints[:, index]), torch.cos(joints[:, index])], -1)
        for index, limit in enumerate(JOINTS)
    ]
    velocity = torch.tensor([limit["velocity"] for limit in JOINTS], dtype=joints.dtype)
    return torch.cat([
        *angles, speeds / velocity, pad_at / OBSERVATION["place"], turned(facing),
        vacuum.unsqueeze(-1), holding.to(joints.dtype).unsqueeze(-1), slow.to(joints.dtype).unsqueeze(-1),
        change / (velocity * SECONDS), last_vacuum.unsqueeze(-1),
    ], -1)


def goal(pad_at, facing, stage, placed, placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw):
    """Each world's goal, 21 numbers (D268, D298, D299, D300), as our engine's goal."""
    def offset(at):
        return (at - pad_at) / OBSERVATION["place"]

    def against(yaw):
        return turned(yaw - facing)

    rest = heading(point(NUMBERS["rest"]["across"], pad_at)).expand_as(facing)
    box = torch.cat([
        offset(placed_at), against(heading(axes(placed_quaternion)[:, 0])), placed_size / OBSERVATION["size"],
    ], -1)
    return torch.cat([
        torch.nn.functional.one_hot(stage, len(STAGES)).to(pad_at.dtype),
        torch.where(placed.unsqueeze(-1), box, 0),
        torch.where(spot.unsqueeze(-1), torch.cat([offset(spot_at), against(spot_yaw)], -1), 0),
        offset(point(NUMBERS["rest"]["at"], pad_at)), against(rest),
    ], -1)


def observe(joints, speeds, pad_at, pad_quaternion, vacuum, holding, slow, change, last_vacuum, stage, placed,
            placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw):
    """What each world's policy reads before the rays, 47 numbers for the `arm` model, as our engine's observe."""
    facing = heading(link(axes(pad_quaternion), NUMBERS["tool"]["across"]))
    return torch.cat([
        own(joints, speeds, pad_at, facing, vacuum, holding, slow, change, last_vacuum),
        goal(pad_at, facing, stage, placed, placed_at, placed_quaternion, placed_size, spot, spot_at, spot_yaw),
    ], -1)


def rays(distances, heights):
    """Each world's sensor distances over their range, then its heights over the pad's highest reach hand down."""
    return torch.cat([distances / OBSERVATION["range"], heights / NUMBERS["heights"]["scale"]], -1)
