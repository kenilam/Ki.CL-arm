import torch

from policy.numbers import NUMBERS
from policy.observation.heading import OBSERVATION, turned

SECONDS = NUMBERS["steps"] * NUMBERS["tick"]
JOINTS = [joint["limit"] for joint in NUMBERS["joints"] if joint["type"] != "fixed"]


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
