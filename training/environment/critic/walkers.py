import numpy as np
import torch
import warp as wp

from environment.critic.bodies import frame
from policy.observation import OBSERVATION


def ahead(moving, ids, ticks, spares):
    """Where each walker `ids` names stands `ticks` records on, as its copy's records have it, or where they last
    have it before then, in the arm's frame: [copies, walkers, 3]."""
    copies, walkers = ids.shape
    if not walkers:
        return torch.zeros(copies, 0, 3)
    every = np.arange(copies)[:, None]
    window = np.minimum(np.maximum(moving.last, 0)[:, None] + np.arange(ticks + 1),
                        np.maximum(moving.length - 1, 0)[:, None])
    later = moving.shows[every, window][:, :, spares:]
    match = later[:, :, None, :] == ids[:, None, :, None]
    latest = ticks - np.argmax(match.any(-1)[:, ::-1], axis=1)
    slot = np.argmax(match[every, latest, np.arange(walkers)[None, :]], -1)
    stood = wp.to_torch(moving.placed)[torch.as_tensor(every), torch.as_tensor(window[every, latest]),
                                       torch.as_tensor(spares + slot), :3]
    return stood.cpu()[..., [1, 2, 0]]


def walkers(copies, bodies, shapes, pad_at, scales, aheads):
    """Each walker's place from the pad, its speed and height, and where its records put it `aheads` records on."""
    moving, scene = copies.moving, copies.scene
    count, spares = bodies.shape[1], len(copies.stock.kinds["spares"])
    rows = np.arange(scene.worlds)[:, None]
    ids = np.where((moving.last >= 0)[:, None], moving.shows[rows, np.maximum(moving.last, 0)[:, None],
                   spares + np.arange(count)], -1)
    at, _ = frame(scene.state[0].body_q.numpy()[bodies])
    scale = torch.as_tensor(scene.model.shape_scale.numpy()[shapes])
    speed = torch.as_tensor(moving.carried.numpy().reshape(scene.worlds, count, 3)[..., [1, 2, 0]])
    places = [(ahead(moving, ids, ticks, spares) - pad_at.unsqueeze(1)) / OBSERVATION["place"] for ticks in aheads]
    features = torch.cat([(at - pad_at.unsqueeze(1)) / OBSERVATION["place"], speed / scales["speed"],
                          2 * scale[..., :2].sum(-1, keepdim=True) / OBSERVATION["place"], *places], -1)
    return features, at, ids >= 0
