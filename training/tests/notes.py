import numpy as np


def gap(a, b):
    worst = 0.0
    for name, note in a.items():
        worst = max(worst, float(np.max(np.abs(np.subtract(note["joints"], b[name]["joints"])))))
        for key in ("pad", "body"):
            if key in note:
                worst = max(worst, float(np.max(np.abs(np.subtract(note[key]["at"], b[name][key]["at"])))))
    return worst
