"""Writes training/arm/policy, the network the engine's forward pass is checked on (D374): the policy's real shapes with
weights drawn at random, and a check on observations spread over the committed cases."""
import torch

from cases import files
from environment.settings import SETTINGS
from loop import weights
from loop.networks import batch, policy_network

if __name__ == "__main__":
    ticks = [tick for one in files.committed("tick") for tick in one["output"]]
    seen = [tick["before"]["observation"] for tick in ticks if "before" in tick]
    whole = torch.tensor([one for one in seen if len(one) == max(map(len, seen))])
    picked = whole[torch.linspace(0, len(whole) - 1, SETTINGS["run"]["check"]).long()]
    folder = files.FOLDER.parent / "policy"
    folder.mkdir(exist_ok=True)
    torch.manual_seed(0)
    weights.write(folder, policy_network(batch({"policy": picked}, "cpu"), SETTINGS["loop"]), picked,
                  SETTINGS["loop"]["activation"])
