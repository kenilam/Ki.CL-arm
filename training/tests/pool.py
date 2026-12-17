import newton

from policy.scene import Scene
from tests import cell, reference, replay

BEFORE, SETTLE = 100, 500
WAKE = [{"body": "case-10", "pos": [-1.6, -1.30931, 0.11], "yaw": 30, "size": [0.2, 0.15, 0.1], "mass": 6.0, "awake": True}]
RESIZE = [
    {"body": "case-8", "size": [0.15, 0.2, 0.2], "mass": 12.0, "move": [0, 0, 0.05]},
    {"body": "case-9", "move": [0, 0.05, 0], "yaw": 10},
]
PALLET = [{"geom": "pallet-0", "size": [0.5, 0.6, 0.1], "move": [0.05, 0, 0.028]}] + [
    {"body": f"case-{i}", "move": [0.05, 0, 0.056]} for i in range(10)
]
CELLS = {"kept": [], "woken": WAKE, "resized": RESIZE, "pallet": PALLET, "all": WAKE + RESIZE + PALLET}
SOURCES = {name: cell.written(edits) for name, edits in CELLS.items()}


def start(source, worlds):
    scene = Scene(source, worlds, "cpu")
    scene.start(cell.qpos(source), source)
    scene.model.joint_q.assign(scene.state[0].joint_q)
    scene.model.joint_qd.zero_()
    return scene, scene.arm()


def settle(scene, hold, steps):
    for _ in range(steps):
        scene.drive(hold)
        scene.step(reference.TICK)
    return scene


def batched(notify):
    scene, hold = start(reference.XML["small"], len(CELLS))
    settle(scene, hold, BEFORE)
    changed = [world for world, edits in enumerate(CELLS.values()) if edits]
    for world in changed:
        name = list(CELLS)[world]
        cell.write(scene, world, CELLS[name], SOURCES[name])
    if notify:
        scene.solver.notify_model_changed(newton.ModelFlags.SHAPE_PROPERTIES | newton.ModelFlags.BODY_INERTIAL_PROPERTIES)
    scene.solver.reset(scene.state[0], world_mask=replay.mask(scene, changed))
    return settle(scene, hold, SETTLE)
