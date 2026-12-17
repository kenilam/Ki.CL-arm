import math

import torch

from policy.numbers import NUMBERS

JOINTS = NUMBERS["joints"]
MOVING = [joint["name"] for joint in JOINTS if joint["type"] != "fixed"]


def rotate(axis, angle):
    """The turn by each world's `angle` about `axis`, as our engine's chain turns: [worlds, 3, 3]."""
    length = math.hypot(*axis)
    u, v, w = (value / length for value in axis)
    c, s = torch.cos(angle), torch.sin(angle)
    t = 1 - c
    return torch.stack([
        torch.stack([t * u * u + c, t * u * v - s * w, t * u * w + s * v], -1),
        torch.stack([t * u * v + s * w, t * v * v + c, t * v * w - s * u], -1),
        torch.stack([t * u * w - s * v, t * v * w + s * u, t * w * w + c], -1),
    ], -2)


def orient(rpy, like):
    roll, pitch, yaw = (torch.full_like(like, value) for value in rpy)
    return rotate((0, 0, 1), yaw) @ rotate((0, 1, 0), pitch) @ rotate((1, 0, 0), roll)


def pad(values):
    """Where each world's joints put the suction pad, in the arm's frame, walking the URDF chain from its root as our engine does: [worlds, 3]."""
    like = values[:, 0]
    children = {joint["child"] for joint in JOINTS}
    link = next(joint["parent"] for joint in JOINTS if joint["parent"] not in children)
    turn = torch.eye(3, dtype=values.dtype).expand(len(values), 3, 3)
    at = torch.zeros(len(values), 3, dtype=values.dtype)
    while link != NUMBERS["tool"]["link"]:
        joint = next(one for one in JOINTS if one["parent"] == link)
        angle = values[:, MOVING.index(joint["name"])] if joint["name"] in MOVING else torch.zeros_like(like)
        at = at + turn @ torch.tensor(joint["origin"]["xyz"], dtype=values.dtype)
        turn = turn @ orient(joint["origin"]["rpy"], like) @ rotate(joint["axis"], angle)
        link = joint["child"]
    x, y, z = (at + turn @ torch.tensor(NUMBERS["tool"]["xyz"], dtype=values.dtype)).unbind(-1)
    return torch.stack([y, z, x], -1)
