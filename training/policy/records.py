import numpy as np

from policy import frame


def records(cell, own, parked, slots, share):
    """One copy's records of `cell` as its slot holds them (D345), padded to `slots`, the spares and walkers of the
    set's stock: for every record each slot's frame and scale, as `parked` has it where the record leaves the slot
    out, each walker's velocity, and which of the cell's ids each slot shows, -1 for none, with those ids. The others'
    cases the copy holds itself, `own`, are left out, as are any past the spares."""
    frames, scales = parked
    spares, walkers, length = slots["spares"], slots["walkers"], slots["records"]
    if len(cell["moving"]) > length:
        raise ValueError(f"a cell holds {len(cell['moving'])} records, more than the {length} a slot holds")
    placed, sized = np.repeat(frames[None], length, 0), np.repeat(scales[None], length, 0)
    speeds = np.zeros((length, walkers, 3), np.float32)
    shows = np.full((length, spares + walkers), -1, np.int32)
    ids = {}
    for record, one in enumerate(cell["moving"]):
        others = [case for case in one["others"] if case["id"] not in own][:spares]
        for slot, case in enumerate(others):
            placed[record, slot] = [*frame.point(case["at"]), *frame.turn(case["quaternion"])]
            sized[record, slot] = frame.halves(case["size"])
            shows[record, slot] = ids.setdefault(case["id"], len(ids))
        for index, walker in enumerate(one["walkers"][:walkers]):
            slot, height = spares + index, walker["height"]
            across = height * share
            placed[record, slot] = [walker["at"]["z"], walker["at"]["x"], height / 2, 0.0, 0.0, 0.0, 1.0]
            sized[record, slot] = [across, height / 2 - across, 0.0]
            speeds[record, index] = [walker["velocity"]["z"], walker["velocity"]["x"], 0.0]
            shows[record, slot] = ids.setdefault(walker["id"], len(ids))
    return {"placed": placed, "sized": sized, "speeds": speeds, "shows": shows, "ids": list(ids)}
