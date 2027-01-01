import copy
import json

import numpy as np
import torch

from loop.folder import written


def write(folder, actor, inputs, activation):
    """The policy as the engine runs it (D352): `policy.json` names each layer's shape, its activation and where its
    numbers start in `policy.bin`, its weights row by row and then its bias, as little-endian 32-bit floats. The
    check, `check.bin`, holds `inputs`, real inputs from the copies, then the policy's six numbers for each, which
    the engine's own have to come within `tolerance` of: ten times the largest gap between the policy in 64-bit
    floats and in 32-bit ones (D374)."""
    linear = [layer for layer in actor.mlp if isinstance(layer, torch.nn.Linear)]
    numbers, layers, at = [], [], 0
    for index, layer in enumerate(linear):
        weights, bias = (part.detach().cpu().numpy() for part in (layer.weight, layer.bias))
        last = index == len(linear) - 1
        layers.append({"shape": list(weights.shape), "at": at, "activation": None if last else activation})
        numbers += [weights.ravel(), bias]
        at += weights.size + bias.size
    with torch.no_grad():
        outputs = actor({"policy": inputs}).cpu().numpy()
        wide = copy.deepcopy(actor).double()({"policy": inputs.double()}).cpu().numpy()
    policy = {"layers": layers, "tolerance": 10 * float(np.abs(wide - outputs).max())}
    check = np.concatenate([inputs.cpu().numpy().ravel(), outputs.ravel()])
    files = {"policy.bin": np.concatenate(numbers).astype("<f4").tobytes(),
             "policy.json": json.dumps(policy, indent=2).encode(), "check.bin": check.astype("<f4").tobytes()}
    for name, content in files.items():
        written(folder / name, lambda path: path.write_bytes(content))


def forward(folder, inputs):
    """The policy's six numbers for each row of `inputs`, read from its files alone, in 32-bit floats."""
    numbers = np.frombuffer((folder / "policy.bin").read_bytes(), "<f4")
    for layer in json.loads((folder / "policy.json").read_text())["layers"]:
        rows, columns = layer["shape"]
        weights = numbers[layer["at"] : layer["at"] + rows * columns].reshape(rows, columns)
        bias = numbers[layer["at"] + rows * columns : layer["at"] + rows * columns + rows]
        inputs = inputs @ weights.T + bias
        if layer["activation"] == "elu":
            inputs = np.where(inputs > 0, inputs, np.expm1(np.minimum(inputs, 0)))
    return inputs


def check(folder):
    """The check's inputs and the policy's numbers for them, as written."""
    layers = json.loads((folder / "policy.json").read_text())["layers"]
    width, out = layers[0]["shape"][1], layers[-1]["shape"][0]
    numbers = np.frombuffer((folder / "check.bin").read_bytes(), "<f4")
    count = len(numbers) // (width + out)
    return numbers[: count * width].reshape(count, width), numbers[count * width :].reshape(count, out)
