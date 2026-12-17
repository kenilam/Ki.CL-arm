import torch

from policy.axes import axes
from policy.numbers import NUMBERS


def dot(one, other):
    return (one * other).sum(-1)


def near(point, at, quaternion, size):
    """How far each world's point is from the nearest point of its box, 0 inside it, as our engine's near."""
    along = torch.einsum("bic,bc->bi", axes(quaternion), point - at)
    half = size / 2
    return (along - torch.maximum(torch.minimum(along, half), -half)).norm(dim=-1)


def height(quaternion, size):
    """How tall each world's box stands: its size along its own axis nearest the vertical."""
    up = axes(quaternion)[:, :, 1].abs().argmax(-1)
    return size.gather(-1, up.unsqueeze(-1)).squeeze(-1)


def between(one, other, either=False):
    """The angle between directions, or between one and either way of the other, from their cross and dot products."""
    one, other = torch.broadcast_tensors(one, other)
    cosine = dot(one, other)
    return torch.atan2(torch.linalg.cross(one, other).norm(dim=-1), cosine.abs() if either else cosine)


def apart(one, other):
    """The angle of the turn from one quaternion to the other in each world."""
    first, second = one[..., :3], other[..., :3]
    w = dot(one, other)
    turned = one[..., 3:] * second - other[..., 3:] * first - torch.linalg.cross(first, second)
    return 2 * torch.atan2(turned.norm(dim=-1), w.abs())


def yawed(yaw):
    """The turn by each world's yaw about the vertical, as a case's record is turned."""
    zero = torch.zeros_like(yaw)
    return torch.stack([zero, torch.sin(yaw / 2), zero, torch.cos(yaw / 2)], -1)


def askew(spot_size, spot_yaw, quaternion, size):
    """How far each world's box is turned from standing as its spot has it, as our engine's askew."""
    spot, own = axes(yawed(spot_yaw)), axes(quaternion)
    angles = between(spot.unsqueeze(2), own.unsqueeze(1), True)
    same = (size.unsqueeze(1) - spot_size.unsqueeze(2)).abs() <= NUMBERS["judge"]["shift"]["distance"]
    return torch.where(same, angles, torch.pi).amin(-1).amax(-1)
