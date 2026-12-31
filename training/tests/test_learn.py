import pytest
import torch

from environment.settings import SETTINGS
from loop.arguments import merged
from loop.learn import STEP, explained, learn
from loop.networks import NUMBERS, batch, networks

COPIES = 8


def made(**loop):
    """Both networks, small, with a stretch played on made-up readings and scores."""
    settings = merged(SETTINGS["loop"], {"policy": [16], "critic": [16], "stretch": 4, "held": 1, **loop})
    generator = torch.Generator().manual_seed(0)
    torch.manual_seed(0)
    drawn = lambda: batch({"policy": torch.randn(COPIES, 5, generator=generator),
                           "critic": torch.randn(COPIES, 7, generator=generator)}, "cpu")
    ppo = networks(drawn(), COPIES, settings, "cpu")
    return ppo, settings, drawn, generator


def stretch(ppo, settings, drawn, generator):
    with torch.inference_mode():
        for _ in range(settings["stretch"]):
            ppo.act(drawn())
            ppo.process_env_step(drawn(), torch.randn(COPIES, generator=generator) * 5, torch.zeros(COPIES, dtype=bool), {})
        ppo.compute_returns(drawn())


def kept(network):
    return [value.detach().clone() for value in network.parameters()]


def same(before, network):
    return all(torch.equal(one, other) for one, other in zip(before, network.parameters()))


def test_only_the_judging_network_learns_while_the_policy_is_held_and_then_both_do():
    ppo, settings, *rest = made()
    policy, critic = kept(ppo.actor), kept(ppo.critic)
    stretch(ppo, settings, *rest)
    _, figures = learn(ppo, 1, settings)
    assert same(policy, ppo.actor) and not same(critic, ppo.critic)
    assert figures["held"] and figures["moved"] == 0 and figures["rate"] == settings["rates"]["policy"]
    assert not ppo.use_clipped_value_loss
    stretch(ppo, settings, *rest)
    _, figures = learn(ppo, 2, settings)
    assert not same(policy, ppo.actor) and not figures["held"] and figures["moved"] > 0
    assert ppo.use_clipped_value_loss


@pytest.mark.parametrize("kl, by", [(1e-12, 1 / STEP), (1e3, STEP)])
def test_the_policys_rate_follows_how_far_it_moved_past_ppos_floor_and_the_judging_networks_stays(kl, by):
    ppo, settings, *rest = made(held=0, kl=kl)
    for iteration in (1, 2):
        stretch(ppo, settings, *rest)
        learn(ppo, iteration, settings)
    rates = [group["lr"] for group in ppo.optimizer.param_groups]
    assert rates == [pytest.approx(settings["rates"]["policy"] * by**2), settings["rates"]["critic"]]


def test_the_judging_networks_values_are_measured_against_the_returns():
    ppo, settings, *rest = made()
    stretch(ppo, settings, *rest)
    ppo.storage.values.copy_(ppo.storage.returns)
    assert explained(ppo.storage) == 1
    ppo.storage.values.zero_()
    assert explained(ppo.storage) == pytest.approx(0)
