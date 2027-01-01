import argparse
import re

from environment.settings import PROFILES, SETTINGS

OVERRIDES = {"copies": int, "hours": float, "seed": int}


def merged(base, change):
    """`base` with `change`'s values in their place, object by object; a key `base` doesn't have fails."""
    unknown = sorted(set(change) - set(base))
    if unknown:
        raise KeyError(f"no setting {', '.join(unknown)}")
    return {**base, **{key: merged(base[key], value) if isinstance(value, dict) else value
                       for key, value in change.items()}}


def name(given):
    """A run's name, its folder's too: small letters and digits, in parts joined by a dash."""
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", given):
        raise argparse.ArgumentTypeError(f"{given!r} isn't a run's name: small letters and digits, joined by dashes")
    return given


def arguments(given=None):
    """A run as executed (D357): its name and set, the rounds or the run whose policy it starts from, if any (D448), its
    profile, and the copies, hours and seed it overrides; its settings are the defaults with the profile's values, then
    the overrides."""
    parser = argparse.ArgumentParser(prog="python -m loop")
    parser.add_argument("--profile", default="l4", choices=sorted(PROFILES))
    parser.add_argument("--run", type=name, required=True)
    parser.add_argument("--set", required=True)
    parser.add_argument("--from", type=name, dest="copy")
    for key, kind in OVERRIDES.items():
        parser.add_argument(f"--{key}", type=kind)
    given = parser.parse_args(given)
    overrides = {key: getattr(given, key) for key in OVERRIDES if getattr(given, key) is not None}
    settings = merged(merged(SETTINGS, PROFILES[given.profile]), {"run": overrides})
    return {"run": given.run, "set": given.set, "copy": given.copy, "profile": given.profile, "overrides": overrides,
            "settings": settings}
