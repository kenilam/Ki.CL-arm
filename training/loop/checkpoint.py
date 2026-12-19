import numpy as np
import torch


def state(iteration, ppo, copies):
    """What a checkpoint keeps (D353): both networks and the optimiser, the levels and their window, and the random
    generators."""
    return {**ppo.save(), "iteration": iteration, "levels": copies.levels.state(),
            "numpy": copies.generator.bit_generator.state, "torch": torch.get_rng_state(),
            "cuda": torch.cuda.get_rng_state_all() if torch.cuda.is_available() else []}


def resume(saved, ppo, copies):
    """Goes on from `saved` if there's one, each copy taking a new job from the levels as they stood; the iteration
    the run had reached."""
    if saved is None:
        return 0
    ppo.load(saved, None, strict=True)
    copies.levels.load(saved["levels"])
    copies.generator.bit_generator.state = saved["numpy"]
    torch.set_rng_state(saved["torch"])
    if saved["cuda"]:
        torch.cuda.set_rng_state_all(saved["cuda"])
    copies.take(np.arange(len(copies.last)))
    return saved["iteration"]
