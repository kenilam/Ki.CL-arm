import mujoco
import numpy as np

GEOMS = {
    "plane": mujoco.mjtGeom.mjGEOM_PLANE,
    "box": mujoco.mjtGeom.mjGEOM_BOX,
    "capsule": mujoco.mjtGeom.mjGEOM_CAPSULE,
    "cylinder": mujoco.mjtGeom.mjGEOM_CYLINDER,
    "mesh": mujoco.mjtGeom.mjGEOM_MESH,
}


def read(solver, motors):
    model = solver.mjw_model
    types = model.geom_type.numpy()
    gain = model.actuator_gainprm.numpy()[0]
    bias = model.actuator_biasprm.numpy()[0]
    return {
        "bodies": model.nbody,
        "joints": model.njnt,
        "motors": model.nu,
        "welds": model.neq,
        "sites": model.nsite,
        "moved": model.nmocap,
        "meshes": model.nmesh,
        "geoms": {name: int(np.sum(types == kind)) for name, kind in GEOMS.items()},
        "gravcomp": int(np.sum(model.body_gravcomp.numpy()[0] > 0)),
        "gains": {name: {"kp": float(gain[i][0]), "kv": float(-bias[i][2])} for i, name in enumerate(motors)},
    }
