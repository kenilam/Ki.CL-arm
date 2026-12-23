import argparse

from environment.settings import PROFILES, SETTINGS

OVERRIDES = {"copies": int, "hours": float, "seed": int}


def merged(base, change):
    """`base` with `change`'s values in their place, object by object; a key `base` doesn't have fails."""
    unknown = sorted(set(change) - set(base))
    if unknown:
        raise KeyError(f"no setting {', '.join(unknown)}")
    return {**base, **{key: merged(base[key], value) if isinstance(value, dict) else value
                       for key, value in change.items()}}


def arguments(given=None):
    """A run as executed (D357): its name and set, its profile, and the copies, hours and seed it overrides; its settings
    are the defaults with the profile's values, then the overrides."""
    parser = argparse.ArgumentParser(prog="python -m loop")
    parser.add_argument("--profile", default="l4", choices=sorted(PROFILES))
    parser.add_argument("--run", required=True)
    parser.add_argument("--set", required=True)
    for name, kind in OVERRIDES.items():
        parser.add_argument(f"--{name}", type=kind)
    given = parser.parse_args(given)
    overrides = {name: getattr(given, name) for name in OVERRIDES if getattr(given, name) is not None}
    settings = merged(merged(SETTINGS, PROFILES[given.profile]), {"run": overrides})
    return {"run": given.run, "set": given.set, "profile": given.profile, "overrides": overrides, "settings": settings}
