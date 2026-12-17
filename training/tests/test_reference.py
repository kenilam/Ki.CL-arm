import numpy as np
import pytest

from policy import load
from policy.scene import ARM, Scene
from tests import inventory, rays, reference, replay, solver, turns

BARS = {"joint": 1e-3, "settle": 0.05, "distance": 0.01, "turn": 2.0, "ray": 1e-3}
GRIP = {"worlds": 4, "stagger": 0.25}


def started(worlds):
    scene = Scene(reference.XML["small"], worlds, "cpu")
    scene.start(reference.SMALL["qpos"], reference.XML["small"])
    return scene


@pytest.mark.parametrize("name", ["small", "full"])
def test_newton_loads_what_our_engine_built(name):
    ours = reference.WHOLE[name]["inventory"]
    theirs = inventory.read(Scene(reference.XML[name], 1, "cpu").solver, list(ours["gains"]))
    free = reference.XML[name].count('type="free"')
    # Newton adds a disabled weld from every free body to the world, and loads the fixed base as a body moved by hand.
    assert theirs == {**ours, "welds": ours["welds"] + free, "moved": ours["moved"] + 1}


def test_each_joint_steps_and_settles_as_ours():
    motors = reference.SMALL["motors"]
    notes = replay.run(started(len(motors)), [one["commands"] for one in motors], [0] * len(motors))
    for world, one in enumerate(motors):
        ours, theirs = one["notes"][one["name"]], notes[world][one["name"]]
        off = dict(zip(ARM, np.abs(np.subtract(ours["joints"], theirs["joints"])).tolist()))
        assert max(off.values()) < BARS["joint"], f"stepping {one['name']}, joints off by {off} rad"
        assert abs(ours["settle"] - theirs["settle"]) <= BARS["settle"], f"stepping {one['name']}"


def test_each_grip_holds_and_releases_as_ours_in_its_own_world():
    payloads = [world % 2 == 0 for world in range(GRIP["worlds"])]
    grips = {one["payload"]: one for one in reference.SMALL["grip"]}
    scene = started(GRIP["worlds"])
    wrong = []

    def isolated(scene, held):
        active = scene.solver.mjw_data.eq_active.numpy()
        gravcomp = scene.solver.mjw_model.body_gravcomp.numpy()
        mapping = scene.solver.mjc_body_to_newton.numpy()
        for world, payload in enumerate(payloads):
            case = scene.body(grips[payload]["commands"][2]["body"], world)
            local = int(np.flatnonzero(solver.row(mapping, world) == case)[0])
            expected = (int(held[world] is not None), float(held[world] is not None and payload))
            if (int(solver.row(active, world).sum()), float(solver.row(gravcomp, world)[local])) != expected:
                wrong.append(world)

    waits = [round(world * GRIP["stagger"] / reference.TICK) for world in range(GRIP["worlds"])]
    notes = replay.run(scene, [grips[payload]["commands"] for payload in payloads], waits, watch=isolated)
    assert not wrong, f"a weld or payload changed outside its own world in worlds {sorted(set(wrong))}"
    for world, payload in enumerate(payloads):
        ours, theirs = grips[payload]["notes"], notes[world]
        held = turns.apart(*(turns.relative(one["carried"]["pad"], one["carried"]["body"]) for one in (ours, theirs)))
        rest = turns.apart(ours["released"]["body"], theirs["released"]["body"])
        joints = np.abs(np.subtract(ours["carried"]["joints"], theirs["carried"]["joints"]))
        label = f"world {world}, payload {payload}"
        assert held[0] < BARS["distance"] and held[1] < BARS["turn"], f"{label}: held case off by {held}"
        assert rest[0] < BARS["distance"] and rest[1] < BARS["turn"], f"{label}: released case off by {rest}"
        assert joints.max() < BARS["joint"], f"{label}: joints off by {dict(zip(ARM, joints.tolist()))} rad"


def test_the_height_rays_hit_what_ours_hit_with_the_arm_and_its_case_left_out():
    cast = reference.SMALL["rays"]
    scene = started(1)
    replay.run(scene, [cast["commands"]], [0])
    held = next(command["body"] for command in cast["commands"] if command["do"] == "grip")
    hits = rays.cast(scene, reference.XML["small"], held)
    assert len(hits) == len(cast["hits"])
    wrong = [
        ray
        for ray, (ours, theirs) in enumerate(zip(cast["hits"], hits))
        if load.same(ours["hit"]) not in (theirs["shape"], theirs["body"])
        or theirs["height"] is None
        or abs(ours["height"] - theirs["height"]) >= BARS["ray"]
    ]
    assert not wrong, f"{len(wrong)} of {len(hits)} rays differ, first {wrong[:10]}"
