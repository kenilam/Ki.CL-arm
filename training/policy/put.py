import numpy as np

from policy import frame, load


def case(arrays, stock, name, world, one):
    q, qd, body = stock.q[name][world], stock.qd[name][world], stock.body[name][world]
    half = frame.halves(one["size"])
    arrays["joint_q"][q : q + 7] = [*frame.point(one["at"]), *frame.turn(one["quaternion"])]
    # Newton keeps a free body's spin in the world's axes, as the cell does.
    arrays["joint_qd"][qd : qd + 6] = [*frame.point(one["velocity"]), *frame.point(one["spin"])]
    arrays["shape_scale"][stock.shape[name][world]] = half
    arrays["body_mass"][body] = one["mass"]
    a, b, c = (value * value for value in half)
    arrays["body_inertia"][body] = np.diag([b + c, a + c, a + b]) * one["mass"] / 3
    arrays["gravcomp"][body] = 0.0


def put(arrays, stock, scene, world, cell):
    """Puts `cell` in copy `world`, every body of the stock it leaves out parked, and says which body holds what."""
    stock.park(arrays, world)
    standing = cell["world"]
    labels = {}
    for kind, solids in (("cases", standing["cases"]), ("pallets", standing["pallets"]), ("belts", standing["belts"])):
        for name, solid in zip(stock.kinds[kind], solids):
            labels[load.same(name)] = solid["id"]
    for name, one in zip(stock.kinds["cases"], standing["cases"]):
        case(arrays, stock, name, world, one)
    for kind in ("pallets", "belts"):
        for name, solid in zip(stock.kinds[kind], standing[kind]):
            shape = stock.shape[name][world]
            arrays["shape_transform"][shape], arrays["shape_scale"][shape] = frame.box(solid)
    boxes = iter(stock.kinds["boxes"])
    cones = {size: iter(names) for size, names in stock.cones.items()}
    for solid in standing["obstacles"]:
        name = next(cones[frame.cone(solid)] if solid["shape"] == "cone" else boxes)
        placed, half = frame.box(solid)
        arrays["joint_X_p"][stock.joint[name][world]] = placed
        if solid["shape"] != "cone":
            arrays["shape_scale"][stock.shape[name][world]] = half
        labels[load.same(name)] = solid["id"]
    arrays["joint_q"][scene.arm_q[world]] = cell["arm"]["joints"]
    arrays["joint_qd"][scene.arm_qd[world]] = 0.0
    holding = cell["arm"]["holding"]
    held = next((name for name, solid in zip(stock.kinds["cases"], standing["cases"]) if solid["id"] == holding), None)
    return {"labels": labels, "own": {one["id"] for one in standing["cases"]}, "held": held}
