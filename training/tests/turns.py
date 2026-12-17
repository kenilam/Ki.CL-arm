import numpy as np


def multiply(a, b):
    w1, x1, y1, z1 = a
    w2, x2, y2, z2 = b
    return np.array([
        w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
        w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
        w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
        w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
    ])


def inverse(q):
    w, x, y, z = q
    return np.array([w, -x, -y, -z])


def rotate(q, v):
    return multiply(multiply(q, [0, *v]), inverse(q))[1:]


def relative(frame, body):
    back = inverse(np.array(frame["turn"], float))
    return {
        "at": rotate(back, np.subtract(body["at"], frame["at"])).tolist(),
        "turn": multiply(back, np.array(body["turn"], float)).tolist(),
    }


def apart(a, b):
    turn = multiply(inverse(np.array(a["turn"], float)), np.array(b["turn"], float))
    distance = float(np.linalg.norm(np.subtract(a["at"], b["at"])))
    # atan2 keeps its digits near zero, where arccos of a float32 dot product can't read below about 0.04°.
    return distance, float(np.degrees(2 * np.arctan2(np.linalg.norm(turn[1:]), abs(turn[0]))))
