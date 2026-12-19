import numpy as np


def draw(turn, count, cases, joints, settings, generator):
    """`count` new jobs' values at the ranges' `turn` (D263, D349): each case's mass, the copy's friction and each
    joint's kp and kv drawn evenly within factors that widen by `widen` a side each turn up to `cap`, and one tick of
    delay with a chance that rises by `rise` each turn up to `most`."""
    wide = min(turn * settings["ranges"]["widen"], settings["ranges"]["cap"])
    chance = min(turn * settings["delay"]["rise"], settings["delay"]["most"])

    def factors(*shape):
        return 1 + generator.uniform(-wide, wide, (count, *shape))

    return {
        "masses": factors(cases), "friction": factors(), "kp": factors(joints), "kv": factors(joints),
        "delay": generator.random(count) < chance,
    }
