def row(array, world):
    # MuJoCo Warp keeps one row of a field while every world shares it, and a row per world once one differs.
    return array[world] if array.shape[0] > 1 else array[0]
