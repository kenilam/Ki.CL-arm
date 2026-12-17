import torch

from policy.observation import rays


def tensors(inputs, dtype):
    """The rays' inputs as the mirror takes them, one world each, every sensor's distances in one row."""
    return {
        "distances": torch.tensor(
            [[distance for sensor in one["sensors"] for distance in sensor["distances"]] for one in inputs], dtype=dtype
        ),
        "heights": torch.tensor([one["heights"] for one in inputs], dtype=dtype),
    }


def quantities(given):
    """What the rays' tolerance is measured on: their numbers."""
    return {"numbers": rays(**given)}
