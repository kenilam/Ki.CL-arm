import torch

STEP = 1.5


def explained(storage):
    """How much of the returns' spread the judging network's values account for, before it learns from them."""
    left = (storage.returns - storage.values).var() / storage.returns.var().clamp(min=1e-8)
    return 1 - left.item()


def moved(ppo):
    """How far the update moved the policy on the stretch it learned from: the KL from what it gave there."""
    storage = ppo.storage
    with torch.inference_mode():
        ppo.actor(storage.observations.flatten(0, 1), stochastic_output=True)
        given = tuple(part.flatten(0, 1) for part in storage.distribution_params)
        return ppo.actor.get_kl_divergence(given, ppo.actor.output_distribution_params).mean().item()


def learn(ppo, iteration, loop):
    """The networks learn from a stretch (D441). For the first `held` iterations only the judging network does, its
    change unclipped, so the policy a run starts from isn't moved by estimates that mean nothing yet. After them both
    do, and the policy's rate follows how far each iteration moves it, to stay near `kl`. PPO's own way shares one rate
    between the networks and stops at 1e-5, which throws a policy with a small spread far off."""
    held = iteration <= loop["held"]
    ppo.actor.requires_grad_(not held)
    ppo.use_clipped_value_loss = not held
    known, policy = explained(ppo.storage), ppo.optimizer.param_groups[0]
    losses, _ = ppo.update()
    figures = {"held": held, "explained": known, "moved": 0.0 if held else moved(ppo), "rate": policy["lr"],
               "spread": ppo.actor.output_std.mean().item()}
    if figures["moved"] > loop["kl"] * 2:
        policy["lr"] /= STEP
    elif not held and figures["moved"] < loop["kl"] / 2:
        policy["lr"] *= STEP
    return losses, figures
