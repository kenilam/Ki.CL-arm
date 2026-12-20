def rows(whole, at, part):
    """`whole` with the rows `at` taken from `part`, key by key, each tensor copied so no other holder of it changes."""
    if whole is None:
        return dict(part)
    merged = {}
    for key, value in whole.items():
        merged[key] = value.clone()
        merged[key][at] = part[key].to(value.dtype)
    return merged
