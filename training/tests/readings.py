import numpy as np

from policy.judge import KINDS
from tests import turns

# By how each moves (D338, D344): the pad and the goal's case as the physics moves them, the rays and the joints as
# the cells' check holds them, and each joint's speed to the joints' number in rad/s (D362).
BARS = {"moved": (0.01, 2.0), "ray": 1e-3, "joint": 1e-3, "speed": 1e-3}


def pose(at, quaternion):
    return {"at": list(at), "turn": [quaternion[3], *quaternion[:3]]}


def ours(one):
    return pose([one["at"][axis] for axis in "xyz"], [one["quaternion"][axis] for axis in "xyzw"])


def seen(read, labels, mask):
    """The ids a copy's sensors saw, from its reading's mask over the sensed bodies of the stock."""
    return {labels[read.contacts.names[geom]] for geom, one in zip(read.sensed, mask) if one}


def pairs(contacts):
    return {tuple(sorted(pair)) for pair in contacts}


def wrong(our, their, held, saw, goal):
    """Each field of a copy's reading, one copy's row of `Read` with the id of the case it holds and the ids its
    sensors saw, that is off ours, read with `goal` (D344)."""
    numbers = {key: np.asarray(value.double()) for key, value in their.items()}
    off = []

    def check(name, bad, value):
        if bad:
            off.append((name, value))

    joints = float(np.abs(numbers["joints"] - our["joints"]).max())
    speeds = float(np.abs(numbers["speeds"] - our["speeds"]).max())
    check("joints", joints >= BARS["joint"], joints)
    check("speeds", speeds >= BARS["speed"], speeds)
    pad = turns.apart(ours(our["pad"]), pose(numbers["pad_at"], numbers["pad_quaternion"]))
    check("pad", pad[0] >= BARS["moved"][0] or pad[1] >= BARS["moved"][1], pad)
    check("vacuum", float(numbers["vacuum"]) != our["vacuum"], float(numbers["vacuum"]))
    check("holding", held != our["holding"], held)
    check("held", bool(their["held"]) != (our["holding"] is not None and our["holding"] == goal), bool(their["held"]))
    check("goal", bool(their["placed"]) != (our["goal"] is not None), bool(their["placed"]))
    if our["goal"] and their["placed"]:
        apart = turns.apart(ours(our["goal"]), pose(numbers["placed_at"], numbers["placed_quaternion"]))
        # A copy holds the cell's sizes as float32 and nothing changes them after, so they match exactly (D362).
        size = np.float32(our["goal"]["size"]).astype(float)
        check("goal place", apart[0] >= BARS["moved"][0] or apart[1] >= BARS["moved"][1], apart)
        check("goal size", not np.array_equal(numbers["placed_size"], size), numbers["placed_size"].tolist())
    kinds = pairs([[KINDS[side] for side in pair] for pair in their["contacts"].tolist() if pair[0] >= 0])
    check("contacts", kinds != pairs([[side["kind"] for side in pair] for pair in our["contacts"]]), kinds)
    distances = float(np.abs(numbers["distances"] - [d for sensor in our["sensors"] for d in sensor["distances"]]).max())
    check("distances", distances >= BARS["ray"], distances)
    check("seen", saw != {id for sensor in our["sensors"] for id in sensor["seen"]}, saw)
    heights = float(np.abs(numbers["heights"] - our["heights"]).max())
    check("heights", heights >= BARS["ray"], heights)
    return off
