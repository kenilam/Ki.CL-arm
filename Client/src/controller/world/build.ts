import robot from 'arm/model/arm/robot.xml?raw';
import type { Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { TICK } from 'arm/controller/constants';

import { box } from './box';
import { cone } from './cone';
import { GROUPS } from './constants';
import { DIRECTIONS } from './fan';
import { mujoco } from './mujoco';
import type { World } from './types';

const SHAPES = { block: box, post: box, cone, wall: box };

const build = ({
  solids: { obstacles, pallets, belts },
  from,
}: {
  solids: Solids;
  from: World | null;
}): World => {
  const names = obstacles.map((_obstacle, index) => {
    return `obstacle-${index}`;
  });
  const parts = [
    ...obstacles.map((obstacle, index) => {
      return SHAPES[obstacle.shape]({
        box: obstacle,
        name: names[index],
        group: GROUPS.obstacles,
      });
    }),
    ...pallets.map((pallet, index) => {
      return box({
        box: pallet,
        name: `pallet-${index}`,
        group: GROUPS.standing,
      });
    }),
    ...belts.map((belt, index) => {
      return box({ box: belt, name: `belt-${index}`, group: GROUPS.standing });
    }),
  ];
  const model = mujoco.MjModel.from_xml_string(
    robot
      .replace(
        '<worldbody>',
        `<asset>${parts
          .map(({ asset }) => {
            return asset;
          })
          .join('')}</asset><worldbody>`
      )
      .replace(
        '</worldbody>',
        `${parts
          .map(({ geom }) => {
            return geom;
          })
          .join('')}</worldbody>`
      )
  );
  const data = new mujoco.MjData(model);

  model.opt.timestep = TICK;

  if (from) {
    data.qpos.set(from.data.qpos);
    data.qvel.set(from.data.qvel);
    data.ctrl.set(from.data.ctrl);
    from.hits.geoms.delete();
    from.hits.distances.delete();
    from.data.delete();
    from.model.delete();
  }

  mujoco.mj_forward(model, data);

  return {
    model,
    data,
    obstacles: new Map(
      obstacles.map(({ id }, index) => {
        return [
          mujoco.mj_name2id(
            model,
            mujoco.mjtObj.mjOBJ_GEOM.value,
            names[index]
          ),
          id,
        ];
      })
    ),
    sites: arm.MODEL.sensors.map(({ id }) => {
      return mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_SITE.value, id);
    }),
    lead: Array.from({ length: model.nu }, (_unused, index) => {
      return (
        -model.actuator_biasprm[index * 10 + 2] /
        model.actuator_gainprm[index * 10]
      );
    }),
    hits: {
      geoms: new mujoco.IntBuffer(DIRECTIONS.length),
      distances: new mujoco.DoubleBuffer(DIRECTIONS.length),
    },
  };
};

export { build };
