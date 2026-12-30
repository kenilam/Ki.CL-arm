import torch
from rsl_rl.algorithms import PPO
from rsl_rl.models import MLPModel
from rsl_rl.storage import RolloutStorage
from tensordict import TensorDict

GROUPS = {"actor": ["policy"], "critic": ["critic"]}
NUMBERS = 6


def batch(observations, device):
    return TensorDict(observations, batch_size=[len(observations["policy"])]).to(device)


def policy_network(observations, loop):
    """The policy's network, which reads its 1,971 numbers and gives six, spread round its output. It doesn't normalise
    them, since their scales are fixed (D268, D352). The vacuum's number starts at `vacuum`, 0, so at a spread
    of 0.5 the valve's state changes by chance about 1 tick in 750 either way (D376). The settings' spread is for a run
    from a copy (D441): one from fresh weights needs a wide one to come across anything."""
    spread = {"class_name": "GaussianDistribution", "init_std": loop["spread"]}
    actor = MLPModel(observations, GROUPS, "actor", NUMBERS, loop["policy"], loop["activation"], distribution_cfg=spread)
    with torch.no_grad():
        actor.mlp[-1].bias[-1] = loop["vacuum"]
    return actor


def networks(observations, copies, loop, device):
    """The policy and the judging network, which reads 2,355 numbers as they are, with rsl_rl's PPO training both
    (D264, D356, D366), each at a rate of its own, which PPO leaves as they are (D441)."""
    actor = policy_network(observations, loop)
    critic = MLPModel(observations, GROUPS, "critic", 1, loop["critic"], loop["activation"])
    storage = RolloutStorage("rl", copies, loop["stretch"], observations, [NUMBERS], device)
    ppo = PPO(actor.to(device), critic.to(device), storage, num_learning_epochs=loop["passes"],
               num_mini_batches=loop["batches"], clip_param=loop["clip"], gamma=loop["discount"], lam=loop["lambda"],
               entropy_coef=loop["entropy"], schedule="fixed", device=device)
    ppo.optimizer = torch.optim.Adam([{"params": network.parameters(), "lr": loop["rates"][name]}
                                      for name, network in (("policy", ppo.actor), ("critic", ppo.critic))])
    return ppo
