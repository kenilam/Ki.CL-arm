import numpy as np
import torch

from policy.axes import axes
from policy.observation import OBSERVATION, heading, turned
from policy.poses import turned as arm


def frame(poses):
    """Newton's poses, [copies, bodies, 7], as places and turns in the arm's frame."""
    at, quaternion = arm(torch.as_tensor(poses).reshape(-1, 7))
    return at.reshape(*poses.shape[:2], 3), quaternion.reshape(*poses.shape[:2], 4)


def sizes(scales):
    """Each box's sizes along the arm's axes, from its half sizes in Newton's."""
    return torch.as_tensor(2 * scales[..., [1, 2, 0]])


def placed(at, quaternion, size, pad_at, facing):
    """Each body's place from the pad, its turn against the pad's heading and its size, at the observation's scales."""
    yaw = heading(axes(quaternion.reshape(-1, 4))[:, 0]).reshape(at.shape[:2])
    return torch.cat([(at - pad_at.unsqueeze(1)) / OBSERVATION["place"], turned(yaw - facing.unsqueeze(1)),
                      size / OBSERVATION["size"]], -1)


def apart(at, pad_at, there):
    """How far each body is from the pad, endless where the copy has nothing there."""
    return torch.where(torch.as_tensor(there), (at - pad_at.unsqueeze(1)).norm(dim=-1), torch.inf)


def bodies(stock, kind):
    """Each copy's bodies and shapes of one kind of the stock: [copies, bodies]."""
    names = stock.kinds[kind]
    count = len(stock.body[names[0]]) if names else 0
    return tuple(np.array([table[name] for name in names], int).T.reshape(count, len(names))
                 for table in (stock.body, stock.shape))
