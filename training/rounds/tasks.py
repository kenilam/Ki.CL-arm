from collections import Counter

import numpy as np
import torch

from rounds import starts
from rounds.play import play
from rounds.states import reached

# Each runs in a process of its own, so what they take and give is plain.


def tried(root, tests, weights, threads):
    """How a copy did on the held cells, by the start each came from, and why its other jobs failed."""
    torch.set_num_threads(threads)
    cells = [cell for group in tests.values() for cell in group]
    names = [name for name, group in tests.items() for _ in group]
    ended, _, _ = play(root, cells, torch.load(weights))
    done = Counter(name for name, how in zip(names, ended) if how == "done")
    return {"done": {name: done[name] for name in tests}, "of": {name: len(group) for name, group in tests.items()},
            "failed": Counter(how for how in ended if how != "done")}


def wander(root, files, marks, weights, seed, settings, path):
    """Plays a copy on cells it was fitted on and writes the states it reached, for the rules arm to go on from."""
    torch.set_num_threads(settings["threads"])
    generator, reach = np.random.default_rng(seed), settings["reach"]
    cells = starts.drawn(files, marks, reach["jobs"], generator)
    _, moments, ticks = play(root, cells, torch.load(weights), kept=True)
    starts.keep(path, reached(cells, moments, ticks, reach, generator))
