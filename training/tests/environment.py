import numpy as np

from environment.copies import Copies
from environment.settings import SETTINGS
from policy.set import Set
from tests import cells

SET = Set(cells.SOURCE, cells.WHOLE["names"], cells.CELLS)
CASE = 16


def give(copies, worlds, given):
    """Gives each of `worlds` the reference cell `given` names for it, and every later job one of them, in place of
    the levels' draw."""
    copies.levels.draw = lambda count: (np.resize(given, count), np.full(count, 4), np.full(count, 1))
    copies.take(np.asarray(worlds))


def built(given):
    """Copies playing the reference cells `given`, copy to cell, at our values, none starting slow."""
    copies = Copies(SET, len(given), "cpu", {**SETTINGS, "slow": 0}, 0)
    give(copies, range(len(given)), given)
    return copies


def blocks(copies):
    """Each copy's numbers the judging network reads beyond the policy's, block by block: [copies, slots, numbers]."""
    critic, settings = copies.observations()["critic"], SETTINGS["critic"]
    at = copies.observation["policy"].shape[1]
    split = {}
    for name, size in (("cases", CASE), ("passing", 9), ("walkers", 14)):
        split[name] = critic[:, at : at + settings[name] * size].reshape(len(critic), settings[name], size)
        at += settings[name] * size
    split["rest"] = critic[:, at:]
    return split
