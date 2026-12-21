import math

import torch

from policy.kinematics import pad
from policy.numbers import NUMBERS

SECONDS = NUMBERS["steps"] * NUMBERS["tick"]
MOVING = [joint["limit"] for joint in NUMBERS["joints"] if joint["type"] != "fixed"]


def column(key, missing, dtype):
    return torch.tensor([limit.get(key, missing) for limit in MOVING], dtype=dtype)


def reach(acceleration, left):
    # The most a joint can move in a tick with `left` before its limit and still stop before it.
    turn = acceleration * SECONDS
    return (-turn + torch.sqrt(turn ** 2 + 2 * acceleration * left.clamp(min=0))) * SECONDS


def clamp(value, low, high):
    return torch.minimum(torch.maximum(value, low), high)


def stages(action, target, change, joints, slow):
    """The limiter's rules in their order over a batch of worlds, as our engine's stages (D273, D291, D377): each joint's change in radians a tick, its number times its acceleration cap added to the change let through on the last tick, held to its top move (D381), then to what it can shed before its limits, the whole step shrunk to the pad's top speed, and last the target kept within the band round the measured angle (D290)."""
    dtype = action.dtype
    lower, upper = column("lower", -math.inf, dtype), column("upper", math.inf, dtype)
    velocity, acceleration = column("velocity", None, dtype), column("acceleration", None, dtype)
    move = velocity * SECONDS
    most = acceleration * SECONDS ** 2
    asked = change + action * most
    fastest = (-move, move)
    capped = clamp(asked, *fastest)
    room = (-reach(acceleration, target - lower), reach(acceleration, upper - target))
    braked = clamp(capped, *room)
    travel = torch.linalg.vector_norm(pad(target + braked) - pad(target), dim=-1)
    speeds = torch.tensor([NUMBERS["speed"]["manual"], NUMBERS["speed"]["fast"]], dtype=dtype)
    top = torch.where(slow, speeds[0], speeds[1]) * SECONDS
    scale = torch.where(travel > top, top / travel, torch.ones_like(travel))
    sent = target + braked * scale.unsqueeze(-1)
    band = (joints - NUMBERS["band"] * move, joints + NUMBERS["band"] * move)
    following = clamp(sent, *band)
    return {
        "asked": asked, "fastest": fastest, "capped": capped, "room": room, "braked": braked,
        "travel": travel, "top": top, "sent": sent, "band": band, "next": following,
    }


def limit(action, target, change, joints, slow):
    """Each world's next target, the change let through and whether the top speed, braking, the pad's cap or the band cut what the policy asked, as our engine's limit."""
    given = stages(action, target, change, joints, slow)
    asked, capped, braked, sent, following = (given[key] for key in ("asked", "capped", "braked", "sent", "next"))
    cut = (
        (asked != capped).any(-1)
        | (capped != braked).any(-1)
        | (given["travel"] > given["top"])
        | (sent != following).any(-1)
    )
    return following, following - target, cut
