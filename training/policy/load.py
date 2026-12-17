import newton
from newton.solvers import SolverMuJoCo


def same(name):
    # Newton's MJCF importer writes a dash in a name as an underscore.
    return name.replace("-", "_") if name else name


def names(labels):
    return [same(label.split("/")[-1]) for label in labels]


def load(source, worlds, device):
    template = newton.ModelBuilder()
    SolverMuJoCo.register_custom_attributes(template)
    template.add_mjcf(source, ctrl_direct=True, convert_mjc_equality_constraints=False)
    builder = newton.ModelBuilder()
    SolverMuJoCo.register_custom_attributes(builder)
    builder.replicate(template, worlds)
    model = builder.finalize(device=device)
    return model, SolverMuJoCo(model, nconmax=256, njmax=1024)
