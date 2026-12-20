import torch


def nearest(features, distance, count):
    """The `count` nearest of each copy's bodies, nearest first, each slot flagged; a slot past what a copy has reads
    zeros, and a body past the `count` nearest is dropped (D350)."""
    short = count - features.shape[1]
    if short > 0:
        features = torch.cat([features, features.new_zeros(features.shape[0], short, features.shape[2])], 1)
        distance = torch.cat([distance, distance.new_full((distance.shape[0], short), torch.inf)], 1)
    order = distance.argsort(-1)[:, :count]
    kept = features.gather(1, order.unsqueeze(-1).expand(-1, -1, features.shape[2]))
    flag = distance.gather(1, order).isfinite().unsqueeze(-1)
    return torch.cat([flag.to(features.dtype), torch.where(flag, kept, 0)], -1).flatten(1)
