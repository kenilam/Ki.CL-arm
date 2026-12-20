import newton
import numpy as np
import warp as wp

from policy.grip import grip
from policy.put import put
from policy.vary import vary

FLAGS = newton.ModelFlags
CHANGED = FLAGS.SHAPE_PROPERTIES | FLAGS.BODY_INERTIAL_PROPERTIES | FLAGS.CONSTRAINT_PROPERTIES | FLAGS.ACTUATOR_PROPERTIES


def fields(model):
    mujoco_fields = model.mujoco
    return {
        "joint_q": model.joint_q,
        "joint_qd": model.joint_qd,
        "joint_X_p": model.joint_X_p,
        "shape_transform": model.shape_transform,
        "shape_scale": model.shape_scale,
        "shape_material_mu": model.shape_material_mu,
        "body_mass": model.body_mass,
        "body_inertia": model.body_inertia,
        "gravcomp": mujoco_fields.gravcomp,
        "equality_constraint_enabled": mujoco_fields.equality_constraint_enabled,
        "equality_constraint_relpose": mujoco_fields.equality_constraint_relpose,
        "actuator_gainprm": mujoco_fields.actuator_gainprm,
        "actuator_biasprm": mujoco_fields.actuator_biasprm,
    }


def write(scene, stock, moving, cells, values=None):
    """Puts each copy's cell of `cells`, copy to cell, in one batch (D335): every array written once, the solver told
    once, the copies reset together, and each copy's records put in its slot (D345), with the values `values` draws
    for it, copy to values, when given (D349). The copies whose jobs ended on a tick take their next cells this way
    together (D346)."""
    model = scene.model
    targets = fields(model)
    arrays = {name: array.numpy() for name, array in targets.items()}
    placed = {world: put(arrays, stock, scene, world, cell) for world, cell in cells.items()}
    for world, one in (values or {}).items():
        vary(arrays, stock, world, one)
    model.joint_q.assign(arrays["joint_q"])
    model.joint_qd.assign(arrays["joint_qd"])
    newton.eval_fk(model, model.joint_q, model.joint_qd, scene.state[1])
    poses = scene.state[1].body_q.numpy()
    for world, one in placed.items():
        if one["held"]:
            grip(arrays, stock, scene, world, one["held"], poses)
    for name, array in targets.items():
        array.assign(arrays[name])
    mass, inertia = arrays["body_mass"], arrays["body_inertia"]
    model.body_inv_mass.assign(np.where(mass > 0, 1 / np.where(mass > 0, mass, 1), 0))
    model.body_inv_inertia.assign(np.linalg.inv(inertia))
    scene.solver.notify_model_changed(CHANGED)
    mask = np.zeros(scene.worlds + 1, bool)
    mask[list(cells)] = True
    scene.solver.reset(scene.state[0], world_mask=wp.array(mask, dtype=wp.bool, device=model.device))
    moving.take(cells, {world: one["own"] for world, one in placed.items()})
    return placed
