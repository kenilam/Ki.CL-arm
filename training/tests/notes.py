import numpy as np

from tests import reference


def gap(a, b):
    worst = 0.0
    for name, note in a.items():
        worst = max(worst, float(np.max(np.abs(np.subtract(note["joints"], b[name]["joints"])))))
        for key in ("pad", "body"):
            if key in note:
                worst = max(worst, float(np.max(np.abs(np.subtract(note[key]["at"], b[name][key]["at"])))))
    return worst


def write(scene, world, held, off, read):
    name, start, body = held
    written = {
        "joints": scene.arm()[world].tolist(),
        "settle": max(0, off - start) * reference.TICK,
        "pad": scene.pose(scene.body("gripper", world)),
    }
    if body:
        written["body"] = scene.pose(scene.body(body, world))
    if body and read:
        written["reading"] = read(world, body)
    return name, written
