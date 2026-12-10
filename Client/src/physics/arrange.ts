import type { Placement, Point } from 'arm/protocol';

import type { World } from './types';

/** Far below the floor, where a case out of the picture meets nothing. */
const AWAY = -100;

/** Where a free body's position starts in `qpos`. */
const at = ({ model }: World, body: number) => {
  return model.jnt_qposadr[model.body_jntadr[body]];
};

/** Stands case body `body` at `centre`, turned `yaw` about the vertical, or by `quaternion`, in the arm's frame. */
const stand = ({
  world,
  body,
  centre: { x, y, z },
  yaw,
  quaternion,
}: {
  world: World;
  body: number;
  centre: Point;
  yaw: number;
  quaternion?: Placement['quaternion'];
}) => {
  // MuJoCo's x, y and z are the arm's z, x and y, so a turn about the arm's y is one about MuJoCo's z.
  world.data.qpos.set(
    quaternion
      ? [z, x, y, quaternion.w, quaternion.z, quaternion.x, quaternion.y]
      : [z, x, y, Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)],
    at(world, body)
  );
};

/** Stands each case of `cases` where it is, turned by its own `quaternion` when it has one, and every other case of the world out of the way. */
const arrange = ({
  world,
  cases,
}: {
  world: World;
  cases: {
    id: string;
    at: Point;
    yaw: number;
    quaternion?: Placement['quaternion'];
    propped?: Pick<Placement, 'quaternion'>;
  }[];
}) => {
  const placed = new Map(
    cases.map((one) => {
      return [one.id, one];
    })
  );

  [...world.cases.values()].forEach(({ id, body }) => {
    const one = placed.get(id);

    stand({
      world,
      body,
      centre: one?.at ?? { x: 0, y: AWAY, z: 0 },
      yaw: one?.yaw ?? 0,
      quaternion: one?.quaternion ?? one?.propped?.quaternion,
    });
  });
};

export { arrange, stand };
