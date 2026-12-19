import numpy as np

from policy.cell import CHANGED
from policy.grip import grip
from policy.suction import EVENTS

FIELDS = ["equality_constraint_enabled", "equality_constraint_relpose", "gravcomp"]


def valve(scene, stock, events, goals, held):
    """Each copy's suction event done in its world, as our engine's controller does (D274): a take welds the goal's
    case, `goals` naming it in the stock, to the pad where it stands and takes its weight off the motors; a release
    lets go of the case `held` names."""
    takes = [world for world in np.flatnonzero(events == EVENTS.index("take")) if goals[world]]
    releases = [world for world in np.flatnonzero(events == EVENTS.index("release")) if held[world]]
    if not takes and not releases:
        return
    mujoco = scene.model.mujoco
    arrays = {name: getattr(mujoco, name).numpy() for name in FIELDS}
    poses = scene.state[0].body_q.numpy()
    for world in takes:
        grip(arrays, stock, scene, world, goals[world], poses)
    for world in releases:
        arrays["equality_constraint_enabled"][stock.weld[held[world]][world]] = False
        arrays["gravcomp"][stock.body[held[world]][world]] = 0.0
    for name in FIELDS:
        getattr(mujoco, name).assign(arrays[name])
    scene.solver.notify_model_changed(CHANGED)
