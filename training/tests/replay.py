import itertools

import newton
import numpy as np
import warp as wp

from tests import hand, plan, reference

BAND = 1e-3
CHANGED = newton.ModelFlags.CONSTRAINT_PROPERTIES | newton.ModelFlags.BODY_INERTIAL_PROPERTIES


def mask(scene, chosen):
    values = np.zeros(scene.worlds + 1, bool)
    values[list(chosen)] = True
    return wp.array(values, dtype=wp.bool, device=scene.model.device)


def drop(scene, plans, reset):
    for world in reset["worlds"]:
        for event in (one for events in plans[world]["events"].values() for one in events):
            hand.switch(scene, scene.body(event["body"], world), False, False)
    scene.solver.notify_model_changed(CHANGED)
    if reset.get("solver", True):
        scene.solver.reset(scene.state[0], world_mask=mask(scene, reset["worlds"]))


def note(scene, world, held, off):
    name, start, body = held
    written = {
        "joints": scene.arm()[world].tolist(),
        "settle": max(0, off - start) * reference.TICK,
        "pad": scene.pose(scene.body("gripper", world)),
    }
    if body:
        written["body"] = scene.pose(scene.body(body, world))
    return name, written


def run(scene, streams, waits, reset=None, before=None, watch=None):
    plans = [plan.build(commands, wait) for commands, wait in zip(streams, waits)]
    scene.place(np.stack([one["place"] for one in plans]))
    scene.model.joint_q.assign(scene.state[0].joint_q)
    scene.model.joint_qd.zero_()
    if before:
        before(scene)
    lengths = np.array([len(one["targets"]) for one in plans])
    offset = np.zeros(scene.worlds, int)
    off = np.full(scene.worlds, -1)
    notes = [{} for _ in plans]
    held = [None] * scene.worlds
    for step in itertools.count():
        if reset and step == reset["at"]:
            drop(scene, plans, reset)
            offset[reset["worlds"]] = step
            off[reset["worlds"]] = -1
            notes = [{} if world in reset["worlds"] else one for world, one in enumerate(notes)]
            held = [None if world in reset["worlds"] else one for world, one in enumerate(held)]
        local = step - offset
        events = [(world, event) for world, one in enumerate(plans) for event in one["events"].get(int(local[world]), [])]
        for world, event in events:
            held[world] = hand.act(scene, world, event)
        if events:
            scene.solver.notify_model_changed(CHANGED)
        if events and watch:
            watch(scene, held)
        for world, one in enumerate(plans):
            if int(local[world]) in one["notes"]:
                name, written = note(scene, world, one["notes"][int(local[world])], off[world])
                notes[world][name] = written
        if np.all(local >= lengths):
            return notes
        targets = np.stack([one["targets"][min(int(local[world]), lengths[world] - 1)] for world, one in enumerate(plans)])
        scene.drive(targets)
        scene.step(reference.TICK)
        moved = np.any(np.abs(scene.arm() - targets) >= BAND, axis=1)
        off[moved] = (local + 1)[moved]
