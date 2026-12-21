import torch

from policy.numbers import NUMBERS


def quantities(given):
    """How near each slow start's pad stands to lifting its cap, named as our engine's bar (D368)."""
    distance = (given["pad_at"] - given["slow_at"]).norm(dim=-1)
    return {"distance": torch.where(given["slow"], (distance - NUMBERS["speed"]["lift"]).abs(), 0)}
