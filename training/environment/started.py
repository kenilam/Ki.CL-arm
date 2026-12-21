import torch


def started(cells, copies):
    """What each job carries into its first tick beside where it stands: where its case's centre was when the pad
    took it, when its cell is after the pick (D296, D376), and whether it starts slow, `slow` of them (D368)."""
    picked = [cell["picked"] for cell in cells]
    return {
        "picked": torch.tensor([one is not None for one in picked]),
        "picked_at": torch.tensor([[one["x"], one["y"], one["z"]] if one else [0, 0, 0] for one in picked],
                                  dtype=torch.float32),
        "slow": torch.as_tensor(copies.generator.random(len(cells)) < copies.settings["slow"]),
    }
