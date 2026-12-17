import * as arm from 'arm/model/arm';
import * as physics from 'arm/physics';
import type { Reading } from 'arm/policy';

import { look } from './look';

// MuJoCo is z up: its x, y and z are the arm's z, x and y, for a turn's axis as for a point.
/** The pad's place and turn, in the arm's frame: the tool point on its link. */
const pad = ({ data, pad: at }: physics.World) => {
  const [x, y, z] = data.xpos.subarray(at * 3, at * 3 + 3);
  const axes = data.xmat.subarray(at * 9, at * 9 + 9);
  const [w, qx, qy, qz] = data.xquat.subarray(at * 4, at * 4 + 4);
  const [px, py, pz] = [0, 3, 6].map((row, index) => {
    return (
      [x, y, z][index] +
      arm.MODEL.tool.xyz.reduce((sum, value, column) => {
        return sum + axes[row + column] * value;
      }, 0)
    );
  });

  return {
    at: { x: py, y: pz, z: px },
    quaternion: { x: qy, y: qz, z: qx, w },
  };
};

/** The arm's world read into a plain record for the policy's parts (D267), with the vacuum as its controller has it and `goal`, the case the arm takes or sets down. */
const read = ({
  world,
  vacuum,
  goal,
}: {
  world: physics.World;
  vacuum: number;
  goal: string | null;
}): Reading => {
  const { model, data, cases } = world;

  return {
    joints: arm.values(physics.joints({ world, grip: vacuum })),
    speeds: Array.from(data.qvel.subarray(0, model.nu)),
    pad: pad(world),
    vacuum,
    holding:
      [...cases.values()].find(({ weld }) => {
        return data.eq_active[weld];
      })?.id ?? null,
    goal:
      physics.placements(world).find(({ id }) => {
        return id === goal;
      }) ?? null,
    sensors: look(world).map(({ distances, seen }) => {
      return { distances, seen };
    }),
    heights: physics.heights(world).map(({ height }) => {
      return height;
    }),
    contacts: physics.contacts({ world, goal }).map((pair) => {
      return pair.map(({ side }) => {
        return side;
      });
    }),
  };
};

export { read };
