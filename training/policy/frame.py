import math

import numpy as np

# The engine writes places in the arm's frame, y up; MuJoCo is z up, its x, y and z the arm's z, x and y. Newton keeps a turn w last.


def point(at):
    return [at["z"], at["x"], at["y"]]


def turn(quaternion):
    return [quaternion["z"], quaternion["x"], quaternion["y"], quaternion["w"]]


def yawed(yaw):
    return [0.0, 0.0, math.sin(yaw / 2), math.cos(yaw / 2)]


def halves(size):
    x, y, z = size
    return [z / 2, x / 2, y / 2]


def box(solid):
    low, high = solid["min"], solid["max"]
    centre = {axis: (low[axis] + high[axis]) / 2 for axis in "xyz"}
    return [*point(centre), *yawed(solid.get("yaw", 0.0))], halves([high[axis] - low[axis] for axis in "xyz"])


def cone(solid):
    return round((solid["max"]["x"] - solid["min"]["x"]) / 2, 6), round(solid["max"]["y"] - solid["min"]["y"], 6)


def rotated(quaternion, directions):
    """`directions` turned by each of MuJoCo's turns, which keep w first: [..., directions, 3]."""
    w, x, y, z = np.moveaxis(quaternion, -1, 0)
    rows = [
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ]
    matrix = np.moveaxis(np.array(rows), (0, 1), (-2, -1))
    return np.einsum("...ij,rj->...ri", matrix, directions)
