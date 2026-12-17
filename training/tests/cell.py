import math
import xml.etree.ElementTree as tree

import numpy as np

from policy import load
from tests import reference, turns


def numbers(text):
    return [float(value) for value in text.split()]


def text(values):
    return " ".join(repr(float(value)) for value in values)


def elements(root):
    bodies = {body.get("name"): body for body in root.iter("body")}
    geoms = {geom.get("name"): geom for geom in root.iter("geom") if geom.get("name")}
    return bodies, geoms


def written(edits):
    root = tree.fromstring(reference.XML["small"])
    bodies, geoms = elements(root)
    for edit in edits:
        element = bodies[edit["body"]] if "body" in edit else geoms[edit["geom"]]
        geom = element.find("geom") if "body" in edit else element
        element.set("pos", text(edit["pos"] if "pos" in edit else np.add(numbers(element.get("pos")), edit.get("move", 0))))
        if "yaw" in edit:
            half = math.radians(edit["yaw"]) / 2
            element.set("quat", text(turns.multiply([math.cos(half), 0, 0, math.sin(half)], numbers(element.get("quat", "1 0 0 0")))))
        if "size" in edit:
            geom.set("size", text(edit["size"]))
        if "mass" in edit:
            geom.set("mass", repr(edit["mass"]))
        if edit.get("awake"):
            element.attrib.pop("gravcomp", None)
    return tree.tostring(root, encoding="unicode")


def qpos(source):
    values = list(reference.SMALL["qpos"])
    at = 0
    for body in tree.fromstring(source).iter("body"):
        for joint in body.findall("joint"):
            free = joint.get("type") == "free"
            if free:
                values[at : at + 7] = numbers(body.get("pos")) + numbers(body.get("quat", "1 0 0 0"))
            at += 7 if free else 1
    return values


def write(scene, world, edits, source):
    model = scene.model
    bodies, geoms = elements(tree.fromstring(source))
    q, starts, children = model.joint_q.numpy(), model.joint_q_start.numpy(), model.joint_child.numpy()
    scale, transform = model.shape_scale.numpy(), model.shape_transform.numpy()
    mass, inertia, gravcomp = model.body_mass.numpy(), model.body_inertia.numpy(), model.mujoco.gravcomp.numpy()
    owners, worlds, labels = model.shape_body.numpy(), model.shape_world.numpy(), np.array(load.names(model.shape_label))
    for name in {edit["body"] for edit in edits if "body" in edit}:
        element, body = bodies[name], scene.body(name, world)
        half = numbers(element.find("geom").get("size"))
        start = starts[int(np.flatnonzero(children == body)[0])]
        w, x, y, z = numbers(element.get("quat", "1 0 0 0"))
        q[start : start + 7] = [*numbers(element.get("pos")), x, y, z, w]
        scale[int(np.flatnonzero(owners == body)[0])] = half
        mass[body] = float(element.find("geom").get("mass", 1000 * 8 * np.prod(half)))
        a, b, c = (one * one for one in half)
        inertia[body] = np.diag([mass[body] * (b + c) / 3, mass[body] * (a + c) / 3, mass[body] * (a + b) / 3])
        gravcomp[body] = float(element.get("gravcomp", 0))
    for name in {edit["geom"] for edit in edits if "geom" in edit}:
        shape = int(np.flatnonzero((labels == load.same(name)) & (worlds == world))[0])
        transform[shape][:3] = numbers(geoms[name].get("pos"))
        scale[shape] = numbers(geoms[name].get("size"))
    model.joint_q.assign(q)
    model.shape_scale.assign(scale)
    model.shape_transform.assign(transform)
    model.body_mass.assign(mass)
    model.body_inv_mass.assign(np.where(mass > 0, 1 / np.where(mass > 0, mass, 1), 0))
    model.body_inertia.assign(inertia)
    model.body_inv_inertia.assign(np.linalg.inv(inertia))
    model.mujoco.gravcomp.assign(gravcomp)
