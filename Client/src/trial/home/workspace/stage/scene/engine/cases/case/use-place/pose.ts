import {
  CONVEYOR,
  bearing,
  forward,
  type Box,
  type Joints,
  type conduct,
} from 'arm/trial/home/workspace/context';

const pose = ({
  box,
  joints,
  state,
}: Pick<ReturnType<typeof conduct>, 'state'> & {
  box: Box;
  joints: Joints;
}) => {
  const [width, height] = box.size;
  const held = state.holding;

  if (held?.own.id === box.id) {
    const pad = forward(joints);

    return {
      at: { ...pad, y: pad.y - height / 2 },
      yaw: held.yaw + bearing(joints),
    };
  }

  const rider = state.riders.get(box.id);

  if (rider) {
    return {
      at: { x: CONVEYOR.x, y: CONVEYOR.height + height / 2, z: rider.z },
      yaw: rider.yaw,
    };
  }

  const own = state.world.cases[box.id];

  if (!own?.at) {
    return null;
  }

  // Square to the cell: turned a quarter when its width lies along z.
  return {
    at: own.at,
    yaw: Math.abs(own.size[0] - width) > 1e-6 ? Math.PI / 2 : 0,
  };
};

export { pose };
