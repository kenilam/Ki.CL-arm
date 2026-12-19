from policy import load
from policy.cast import Cast
from policy.read import Read
from policy.stock import Stock
from tests import readings, reference, replay


def reader(scene):
    """What a copy of the small scene reads at a note or a grip, its goal the case that names (D344)."""
    read = Read(scene, Stock(scene, reference.SMALL["names"]), Cast(scene))
    labels = {load.same(name): id for name, id in reference.SMALL["labels"].items()}

    def at(world, body):
        held = read.held()
        goal = reference.SMALL["labels"][body]
        reading = read([labels] * scene.worlds, [goal] * scene.worlds, [float(name is not None) for name in held])
        row = {key: value[world] for key, value in reading.items()}
        name = held[world] and load.same(held[world])
        return {"reading": row, "held": name and labels[name], "seen": readings.seen(read, labels, row["seen"]), "goal": goal}

    return at


def test_a_copy_reads_each_grip_as_our_controller_does():
    grips = reference.SMALL["grip"]
    scene = reference.started(len(grips))
    notes = replay.run(scene, [one["commands"] for one in grips], [0] * len(grips), read=reader(scene))
    wrong = [
        (one["payload"], name, off)
        for world, one in enumerate(grips)
        for name, ours in one["notes"].items()
        if "reading" in ours
        for theirs in [notes[world][name]["reading"]]
        for off in [readings.wrong(ours["reading"], theirs["reading"], theirs["held"], theirs["seen"], theirs["goal"])]
        if off
    ]
    assert not wrong, f"read off ours at {wrong}"
