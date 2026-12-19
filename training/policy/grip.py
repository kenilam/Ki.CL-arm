import mujoco
import numpy as np


def grip(arrays, stock, scene, world, name):
    """Welds case `name` to the pad as they stand and takes its weight off the motors, as our engine's grip does."""
    poses = scene.state[1].body_q.numpy()

    def pose(body):
        x, y, z, i, j, k, w = poses[body]
        return np.array([x, y, z], float), np.array([w, i, j, k], float)

    back = [np.zeros(3), np.zeros(4)]
    relative = [np.zeros(3), np.zeros(4)]
    mujoco.mju_negPose(*back, *pose(scene.body("gripper", world)))
    mujoco.mju_mulPose(*relative, *back, *pose(stock.body[name][world]))
    w, x, y, z = relative[1]
    weld = stock.weld[name][world]
    arrays["equality_constraint_relpose"][weld] = [*relative[0], x, y, z, w]
    arrays["equality_constraint_enabled"][weld] = True
    arrays["gravcomp"][stock.body[name][world]] = 1.0
