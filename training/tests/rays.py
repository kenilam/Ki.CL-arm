import newton
import warp as wp
from newton._src.geometry import raycast

from policy import load


def cast(scene, grid, world=0):
    model, state = scene.model, scene.state[0]
    device = model.device
    types = model.shape_type.numpy().copy()
    types[(model.shape_flags.numpy() & int(newton.ShapeFlags.COLLIDE_SHAPES)) == 0] = -1
    worlds = model.shape_world.numpy()
    types[(worlds != world) & (worlds != -1)] = -1
    shape_type = wp.array(types, dtype=int, device=device)
    shapes = load.names(model.shape_label)
    bodies = load.names(model.body_label)
    owners = model.shape_body.numpy()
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
    for ray in range(grid["count"] ** 2):
        x = grid["start"] + (ray % grid["count"]) * grid["step"]
        y = grid["start"] + (ray // grid["count"]) * grid["step"]
        distance.fill_(1.0e10)
        index.fill_(-1)
        body.fill_(-1)
        lock.zero_()
        wp.launch(
            raycast.raycast_kernel,
            dim=model.shape_count,
            inputs=[state.body_q, model.shape_body, model.shape_transform, shape_type, model.shape_scale,
                    model.shape_source_ptr, wp.vec3(x, y, grid["from"]), wp.vec3(0.0, 0.0, -1.0), lock],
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
            "height": grid["from"] - float(distance.numpy()[0]),
        })
    return hits
