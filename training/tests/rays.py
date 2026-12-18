import numpy as np

from policy import load
from policy.cast import Cast


def cast(scene, held=None, world=0):
    """What each height ray of copy `world` meets, named by its shape and its body, the case `held` left out, as our engine's heights."""
    model = scene.model
    shapes, bodies, owners = load.names(model.shape_label), load.names(model.body_label), model.shape_body.numpy()
    geoms = scene.solver.mjc_geom_to_newton_shape.numpy()[world]
    left = {}
    if held:
        shape = int(np.flatnonzero(owners == scene.body(held, world))[0])
        left[world] = int(np.flatnonzero(geoms == shape)[0])
    hit, heights = Cast(scene).heights(left)
    named = []
    for geom, height in zip(hit[world], heights[world]):
        if geom < 0:
            named.append({"shape": None, "body": None, "height": None})
            continue
        shape = int(geoms[geom])
        owner = int(owners[shape])
        named.append({"shape": shapes[shape], "body": bodies[owner] if owner >= 0 else "world", "height": float(height)})
    return named
