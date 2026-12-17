import numpy as np

from tests import reference


def build(commands, wait):
    current = np.array(commands[0]["joints"])
    targets = [current] * wait
    events = {}
    notes = {}
    for command in commands[1:]:
        if command["do"] == "ramp":
            goal = np.array(command["joints"])
            steps = round(command["seconds"] / reference.TICK)
            targets += [current + (goal - current) * (step + 1) / steps for step in range(steps)]
            current = goal
            continue
        if command["do"] == "hold":
            start = len(targets)
            targets += [current] * round(command["seconds"] / reference.TICK)
            notes[len(targets)] = (command["note"], start, command.get("body"))
            continue
        events.setdefault(len(targets), []).append(command)
    return {"place": np.array(commands[0]["joints"]), "targets": targets, "events": events, "notes": notes}
