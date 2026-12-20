def vary(arrays, stock, world, values):
    """Copy `world`'s values for its job, set on its cell and parked stock (D263, D349): each case's mass and inertia
    by a factor of its own, every shape's friction by the copy's, and each motor's kp and kv by factors of their own."""
    for name, factor in zip(stock.kinds["cases"], values["masses"]):
        body = stock.body[name][world]
        arrays["body_mass"][body] *= factor
        arrays["body_inertia"][body] *= factor
    arrays["shape_material_mu"][stock.shapes[world]] *= values["friction"]
    rows = stock.actuators[world]
    # A position motor holds kp in its gain and -kp, -kv in its bias.
    arrays["actuator_gainprm"][rows, 0] *= values["kp"]
    arrays["actuator_biasprm"][rows, 1] *= values["kp"]
    arrays["actuator_biasprm"][rows, 2] *= values["kv"]
