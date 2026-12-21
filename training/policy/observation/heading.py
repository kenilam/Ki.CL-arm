import torch

from policy.numbers import NUMBERS

OBSERVATION = NUMBERS["observation"]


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
