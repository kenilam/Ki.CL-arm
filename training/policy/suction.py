import torch

from policy.axes import axes
from policy.numbers import NUMBERS

EVENTS = [None, "take", "missed", "release"]


def link(frame, vector):
    # A vector in the pad's link axes, in the arm's frame: the link's x, y and z are the arm's z, x and y.
    x, y, z = vector
    return frame[:, 0] * y + frame[:, 1] * z + frame[:, 2] * x


def clearance(pad_at, pad_quaternion, goal_at, goal_quaternion, goal_size):
    """How much room each world's pad has left before it stops pressing on its goal's case, as our engine's clearance (D286)."""
    frame = axes(pad_quaternion)
    normal = link(frame, NUMBERS["tool"]["normal"])
    wide, deep = NUMBERS["housing"]["half"]
    own = axes(goal_quaternion)
    toward = torch.einsum("bic,bc->bi", own, normal)
    face = torch.stack([-toward, toward], -1).reshape(-1, 6).argmax(-1)
    index, sign = face // 2, 1 - 2 * (face % 2)
    rows = torch.arange(len(face))
    half = goal_size / 2
    centre = goal_at + own[rows, index] * (sign * half[rows, index]).unsqueeze(-1)
    corners = torch.stack(
        [pad_at + link(frame, (0, side * wide, end * deep)) for side in (-1, 1) for end in (-1, 1)], 1
    )
    along = torch.einsum("bkc,bic->bki", corners - centre.unsqueeze(1), own)
    reach = torch.where(torch.nn.functional.one_hot(index, 3).bool(), torch.full_like(half, NUMBERS["stroke"]), half)
    return (reach.unsqueeze(1) - along.abs()).amin((1, 2))


def suction(vacuum, open, holding, pad_at, pad_quaternion, goal, goal_at, goal_quaternion, goal_size):
    """Each world's valve after its vacuum number and what it does, an index into EVENTS, as our engine's suction (D274)."""
    now = torch.where(vacuum.abs() > NUMBERS["valve"], vacuum > 0, open)
    pressed = goal & (clearance(pad_at, pad_quaternion, goal_at, goal_quaternion, goal_size) >= 0)
    event = torch.where(now & ~open, torch.where(pressed, 1, 2), 0)
    return now, torch.where(~now & open & holding, 3, event)
