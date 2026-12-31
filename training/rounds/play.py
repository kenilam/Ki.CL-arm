import json
from pathlib import Path

import numpy as np
import torch

from environment.copies import Copies
from environment.each import Each
from environment.settings import SETTINGS
from loop.networks import batch, policy_network
from policy.judge import REASONS
from policy.set import Set

READ = ("joints", "speeds", "placed_at", "placed_quaternion", "holding")
CARRIED = ("target", "change", "picked_at")


def moment(copies):
    """What a state is made of, for every copy, as the tick begins."""
    return {**{key: copies.reading[key].numpy().copy() for key in READ},
            **{key: copies.carried[key].numpy().copy() for key in CARRIED}}


def play(root, cells, weights, kept=False):
    """A copy of the rules arm playing each of `cells` once, on the numbers it's surest of, at our own values with no
    delay and no slow start: how each job ended, and with `kept` each tick's moment and how many each job had."""
    count, settings = len(cells), {**SETTINGS, "slow": 0}
    names = json.loads((Path(root) / "index.json").read_text())["names"]
    made = Set((Path(root) / "scene.xml").read_text(), names, cells)
    copies = Copies(made, count, "cpu", settings, 0, Each(made))
    observations = batch(copies.observations(), "cpu")
    actor = policy_network(observations, settings["loop"])
    actor.load_state_dict(weights)
    ended, moments, ticks = [None] * count, [], np.zeros(count, int)
    with torch.inference_mode():
        while None in ended:
            if kept:
                moments.append(moment(copies))
            ticks += [one is None for one in ended]
            out = copies.step(actor(observations))
            observations = batch(out["observations"], "cpu")
            for at, reason in zip(out["ended"]["copies"], out["ended"]["reasons"]):
                ended[at] = ended[at] or REASONS[reason] or "done"
    return ended, moments, ticks
