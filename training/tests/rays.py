import math
import xml.etree.ElementTree as tree

import newton
import warp as wp
from newton._src.geometry import raycast

from policy import load
from tests import reference


def points():
    heights = reference.NUMBERS["heights"]
    span = math.ceil(heights["radius"] / heights["step"])
    line = [heights["offset"] + (index - span) * heights["step"] for index in range(2 * span + 1)]
    return [(x, y) for y in line for x in line if math.hypot(x, y) <= heights["radius"]]


def arm(source):
    base = next(body for body in tree.fromstring(source).iter("body") if body.get("name") == "base")
    return {load.same(body.get("name")) for body in base.iter("body")}


def cast(scene, source, held=None, world=0):
    # Newton's raycast has no ray groups, so a shape is left out by taking away its type: the arm's, the case it holds and every other world's, as our rays leave out the arm's group.
    model, state = scene.model, scene.state[0]
    device = model.device
    start = reference.NUMBERS["heights"]["start"]
    shapes = load.names(model.shape_label)
    bodies = load.names(model.body_label)
    owners = model.shape_body.numpy()
    left = arm(source) | ({load.same(held)} if held else set())
    types = model.shape_type.numpy().copy()
    types[(model.shape_flags.numpy() & int(newton.ShapeFlags.COLLIDE_SHAPES)) == 0] = -1
    worlds = model.shape_world.numpy()
    types[(worlds != world) & (worlds != -1)] = -1
    for shape, owner in enumerate(owners):
        if owner >= 0 and bodies[owner] in left:
            types[shape] = -1
    shape_type = wp.array(types, dtype=int, device=device)
    lock = wp.zeros(1, dtype=wp.int32, device=device)
    distance = wp.zeros(1, dtype=float, device=device)
    index = wp.zeros(1, dtype=int, device=device)
    body = wp.zeros(1, dtype=int, device=device)
    unused = [
        wp.array([], dtype=int, device=device),
        wp.array([], dtype=wp.vec3, device=device),
        wp.array([], dtype=int, device=device),
        wp.empty(0, dtype=wp.bool, device=device),
        wp.empty(0, dtype=wp.int32, device=device),
    ]
    hits = []
    for x, y in points():
        distance.fill_(1.0e10)
        index.fill_(-1)
        body.fill_(-1)
        lock.zero_()
        wp.launch(
            raycast.raycast_kernel,
            dim=model.shape_count,
            inputs=[state.body_q, model.shape_body, model.shape_transform, shape_type, model.shape_scale,
                    model.shape_source_ptr, wp.vec3(x, y, start), wp.vec3(0.0, 0.0, -1.0), lock],
            outputs=[distance, index, body, *unused],
            device=device,
        )
        shape = int(index.numpy()[0])
        if shape < 0:
            hits.append({"shape": None, "body": None, "height": None})
            continue
        owner = int(owners[shape])
        hits.append({
            "shape": shapes[shape],
            "body": bodies[owner] if owner >= 0 else "world",
            "height": start - float(distance.numpy()[0]),
        })
    return hits
