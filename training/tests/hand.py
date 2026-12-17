import numpy as np

from tests import turns


def weld(scene, case):
    return int(np.flatnonzero(scene.model.mujoco.equality_constraint_body2.numpy() == case)[0])


def switch(scene, case, on, payload):
    mujoco = scene.model.mujoco
    enabled = mujoco.equality_constraint_enabled.numpy()
    enabled[weld(scene, case)] = on
    mujoco.equality_constraint_enabled.assign(enabled)
    gravcomp = mujoco.gravcomp.numpy()
    gravcomp[case] = float(payload)
    mujoco.gravcomp.assign(gravcomp)


def act(scene, world, event):
    case = scene.body(event["body"], world)
    if event["do"] == "release":
        switch(scene, case, False, False)
        return None
    held = turns.relative(scene.pose(scene.body("gripper", world)), scene.pose(case))
    relpose = scene.model.mujoco.equality_constraint_relpose.numpy()
    w, x, y, z = held["turn"]
    relpose[weld(scene, case)] = [*held["at"], x, y, z, w]
    scene.model.mujoco.equality_constraint_relpose.assign(relpose)
    switch(scene, case, True, event["payload"])
    return {"case": case, "payload": event["payload"]}
