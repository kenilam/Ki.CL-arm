import torch


def axes(quaternion):
    """Where each world's turn takes the arm frame's x, y and z axes: [worlds, 3, 3], one axis a row."""
    x, y, z, w = quaternion.unbind(-1)
    return torch.stack([
        torch.stack([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], -1),
        torch.stack([2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], -1),
        torch.stack([2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], -1),
    ], -2)
