OBSTACLES = ["block", "post", "wall", "cone"]
LEVELS = 5


def level(difficulty):
    """The first level whose limits a cell fits, from its measures (D309, D348): 1 still, 2 with obstacles in reach,
    3 with other arms' cases coming by, 4 with walkers coming by, and 5 where the rules arm stopped or didn't finish."""
    rules, within = difficulty["rules"], difficulty["within"]
    if rules["stopped"] or rules["took"] is None:
        return 5
    if difficulty["walkers"]["passing"]:
        return 4
    if within["others"]:
        return 3
    if any(within[kind] for kind in OBSTACLES):
        return 2
    return 1
