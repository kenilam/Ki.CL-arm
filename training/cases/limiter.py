import torch

from policy.limiter import stages

KEYS = ("action", "target", "change", "joints")


def tensors(inputs, dtype):
    """The limiter's inputs as the mirror takes them, one world each."""
    return {
        **{key: torch.tensor([one[key] for one in inputs], dtype=dtype) for key in KEYS},
        "slow": torch.tensor([one["slow"] for one in inputs]),
    }


def off(values, bounds):
    low, high = bounds
    return torch.minimum((values - low).abs(), (values - high).abs()).amin(-1)


def quantities(given):
    """What the limiter's tolerance is measured on, named as our engine's bars, with its outputs, the target and the change."""
    s = stages(**given)
    return {
        "accel": off(s["asked"], s["allowed"]),
        "brake": off(s["accelerated"], s["room"]),
        "pad": (s["travel"] - s["top"]).abs(),
        "band": off(s["sent"], s["band"]),
        "target": s["next"],
        "change": s["next"] - given["target"],
    }
