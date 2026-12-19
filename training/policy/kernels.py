import warp as wp


@wp.kernel
def carry(joints: wp.array(dtype=wp.int32), velocity: wp.array(dtype=wp.vec3), step: float, frames: wp.array(dtype=wp.transform)):
    one = wp.tid()
    held = frames[joints[one]]
    frames[joints[one]] = wp.transform(wp.transform_get_translation(held) + velocity[one] * step, wp.transform_get_rotation(held))


# Each copy's record `at` from its slot (D345): the spares' and walkers' frames and scales, and the walkers' velocity.
@wp.kernel
def stand(at: wp.array(dtype=wp.int32), length: wp.array(dtype=wp.int32), placed: wp.array3d(dtype=wp.transform),
         sized: wp.array3d(dtype=wp.vec3), speeds: wp.array3d(dtype=wp.vec3), joints: wp.array2d(dtype=wp.int32),
         shapes: wp.array2d(dtype=wp.int32), spares: int, frames: wp.array(dtype=wp.transform),
         scales: wp.array(dtype=wp.vec3), velocity: wp.array(dtype=wp.vec3)):
    copy, slot = wp.tid()
    record = at[copy]
    if record < length[copy]:
        frames[joints[copy, slot]] = placed[copy, record, slot]
        scales[shapes[copy, slot]] = sized[copy, record, slot]
        walkers = joints.shape[1] - spares
        if slot >= spares:
            velocity[copy * walkers + slot - spares] = speeds[copy, record, slot - spares]
