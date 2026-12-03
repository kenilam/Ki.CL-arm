import type { Box, Point } from 'arm/protocol';
import type * as capsules from 'arm/model/capsules';
import type { Rect } from 'arm/model/rect';

type Parts = {
  shapes: capsules.Capsule[];
  gripper: Rect;
  load: Rect | undefined;
};

/** The arm's parts in a turned solid's own frame: turned back about the solid's centre by its yaw, so the solid stands square and the usual tests apply. */
const into = ({ shapes, gripper, load }: Parts, solid: Box): Parts => {
  const yaw = solid.yaw ?? 0;
  const cx = (solid.min.x + solid.max.x) / 2;
  const cz = (solid.min.z + solid.max.z) / 2;
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const back = <T extends { x: number; z: number }>(point: T): T => {
    const [x, z] = [point.x - cx, point.z - cz];

    return { ...point, x: cx + x * cos - z * sin, z: cz + x * sin + z * cos };
  };
  const rect = (one: Rect): Rect => {
    return { ...back(one), yaw: one.yaw - yaw };
  };

  return {
    shapes: shapes.map(({ from, to, radius }) => {
      return { from: back<Point>(from), to: back<Point>(to), radius };
    }),
    gripper: rect(gripper),
    load: load && rect(load),
  };
};

export { into };
export type { Parts };
