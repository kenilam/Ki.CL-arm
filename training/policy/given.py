from policy.limiter import MOVING

JUDGE = ("pad_at", "pad_quaternion", "holding", "held", "placed", "placed_at", "placed_quaternion", "placed_size",
         "contacts", "seen")
CARRIED = ("seconds", "has_best", "best", "since", "picked", "picked_at", "last", "last_pad_at", "last_pad_quaternion",
           "last_goal", "last_goal_at", "last_goal_quaternion", "open", "event")
OWN = ("joints", "speeds", "pad_at", "pad_quaternion", "vacuum", "holding", "placed", "placed_at", "placed_quaternion",
       "placed_size")


def hold(numbers):
    return numbers.clamp(-1, 1)


def judge(reading, goal, carried):
    return {**{key: reading[key] for key in JUDGE}, **{key: goal[key] for key in ("known", "case", "spot", "spot_at",
            "spot_size", "spot_yaw")}, **{key: carried[key] for key in CARRIED}}


def observation(reading, goal, carried):
    return {
        **{key: reading[key] for key in OWN},
        "slow": carried["slow"], "change": carried["change"], "last_vacuum": carried["vacuum"],
        **{key: goal[key] for key in ("stage", "spot", "spot_at", "spot_yaw")},
    }


def limiter(reading, numbers, carried):
    return {"action": hold(numbers)[:, :len(MOVING)], "target": carried["target"], "change": carried["change"],
            "joints": reading["joints"], "slow": carried["slow"]}


def suction(reading, numbers, carried):
    return {
        "vacuum": hold(numbers[:, len(MOVING)] + carried["open"].to(numbers.dtype) * 2 - 1), "open": carried["open"],
        "holding": reading["holding"],
        "pad_at": reading["pad_at"], "pad_quaternion": reading["pad_quaternion"], "goal": reading["placed"],
        "goal_at": reading["placed_at"], "goal_quaternion": reading["placed_quaternion"],
        "goal_size": reading["placed_size"],
    }
