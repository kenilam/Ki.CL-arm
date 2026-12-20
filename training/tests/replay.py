import itertools

import newton
import numpy as np
import warp as wp

from tests import hand, plan, reference
from tests.notes import write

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


def run(scene, streams, waits, reset=None, before=None, watch=None, read=None):
    """Each world's commands, its notes written as our engine's are, with what `read` gives for a world and the
    case a note or a grip names, where given (D344)."""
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
        # A hold's note is written before the events at its end, as our engine's hold ends before its grip.
        for world, one in enumerate(plans):
            if int(local[world]) in one["notes"]:
                name, written = write(scene, world, one["notes"][int(local[world])], off[world], read)
                notes[world][name] = written
        for world, event in events:
            held[world] = hand.act(scene, world, event)
        if events:
            scene.solver.notify_model_changed(CHANGED)
        if events and watch:
            watch(scene, held)
        for world, event in events if read else []:
            if event["do"] == "grip":
                notes[world][event["note"]] = {"reading": read(world, event["body"])}
        if np.all(local >= lengths):
            return notes
        targets = np.stack([one["targets"][min(int(local[world]), lengths[world] - 1)] for world, one in enumerate(plans)])
        scene.drive(targets)
        scene.step(reference.TICK)
        moved = np.any(np.abs(scene.arm() - targets) >= BAND, axis=1)
        off[moved] = (local + 1)[moved]
