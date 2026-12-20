import numpy as np

from policy.frame import rotated
from policy.numbers import NUMBERS

# A missing goal stands in as our engine's cases do (`cases/suction`): a unit case, level, at the arm's origin.
BLANK = {"at": [0.0, 0.0, 0.0], "quaternion": [0.0, 0.0, 0.0, 1.0], "size": [1.0, 1.0, 1.0]}


def turned(pose):
    """Newton's poses in the arm's frame, y up: its x, y and z are MuJoCo's y, z and x, a turn's axis as a point's."""
    return pose[:, [1, 2, 0]], pose[:, [4, 5, 3, 6]]


def pad(poses):
    """The pad's place and turn in each copy, the tool point on the link `poses` holds, as our engine reads it."""
    at = poses[:, :3] + rotated(poses[:, [6, 3, 4, 5]], [NUMBERS["tool"]["xyz"]])[:, 0]
    return turned(np.concatenate([at, poses[:, 3:]], -1))


def placed(scene, stock, poses, names):
    """Where each copy's goal case stands, its sizes along the arm's axes, given its name in the stock or None."""
    scales = scene.model.shape_scale.numpy()
    rows = {"at": [], "quaternion": [], "size": []}
    for world, name in enumerate(names):
        one = BLANK
        if name:
            at, quaternion = turned(poses[stock.body[name][world]][None])
            x, y, z = scales[stock.shape[name][world]]
            one = {"at": at[0], "quaternion": quaternion[0], "size": [y * 2, z * 2, x * 2]}
        for key in rows:
            rows[key].append(one[key])
    return {key: np.array(values, float) for key, values in rows.items()}
