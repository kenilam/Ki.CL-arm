import robot from 'arm/model/arm/robot.xml?raw';
import type { Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { TICK } from 'arm/controller/constants';

import { body } from './body';
import { box } from './box';
import { cone } from './cone';
import { FREE, GROUPS } from './constants';
import { DIRECTIONS } from './fan';
import { grip } from './grip';
import { mujoco } from './mujoco';
import type { World } from './types';

const SHAPES = { block: box, post: box, cone, wall: box };

/** The floor everything stands on, so a case knocked off lands somewhere. */
const FLOOR = '<geom name="floor" type="plane" size="0 0 1"/>';

/** Where a free body's position and speed start in `qpos` and `qvel`. */
const free = ({ model }: World, at: number) => {
  const joint = model.body_jntadr[at];

  return { qpos: model.jnt_qposadr[joint], qvel: model.jnt_dofadr[joint] };
};

/**
 * The arm's world with `solids` round it. Each case stands where `solids`
 * puts it, except one welded to the pad in `from`, which stays where it
 * hangs, welded; the arm's joints carry over from `from` too.
 */
const build = ({
  solids: { obstacles, pallets, belts, cases },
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
        `${FLOOR}${parts
          .map(({ geom }) => {
            return geom;
          })
          .join('')}${cases
          .map((one, index) => {
            return body({ box: one, name: `case-${index}` });
          })
          .join('')}</worldbody><equality>${cases
          .map((_one, index) => {
            return `<weld name="case-${index}" body1="${arm.MODEL.tool.link}" body2="case-${index}" active="false"/>`;
          })
          .join('')}</equality>`
      )
  );
  const data = new mujoco.MjData(model);
  const named = (type: { value: number }, name: string) => {
    return mujoco.mj_name2id(model, type.value, name);
  };
  const world: World = {
    model,
    data,
    obstacles: new Map(
      obstacles.map(({ id }, index) => {
        return [named(mujoco.mjtObj.mjOBJ_GEOM, names[index]), id];
      })
    ),
    cases: new Map(
      cases.map(({ id }, index) => {
        const at = named(mujoco.mjtObj.mjOBJ_BODY, `case-${index}`);

        return [
          model.body_geomadr[at],
          {
            id,
            body: at,
            weld: named(mujoco.mjtObj.mjOBJ_EQUALITY, `case-${index}`),
          },
        ];
      })
    ),
    pad: named(mujoco.mjtObj.mjOBJ_BODY, arm.MODEL.tool.link),
    sites: arm.MODEL.sensors.map(({ id }) => {
      return named(mujoco.mjtObj.mjOBJ_SITE, id);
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

  model.opt.timestep = TICK;

  if (!from) {
    mujoco.mj_forward(model, data);

    return world;
  }

  // The arm's joints come first in `qpos` and `qvel`, a motor each.
  data.qpos.set(from.data.qpos.subarray(0, from.model.nu));
  data.qvel.set(from.data.qvel.subarray(0, from.model.nu));
  data.ctrl.set(from.data.ctrl);

  const carried = [...from.cases.values()]
    .filter(({ weld }) => {
      return from.data.eq_active[weld];
    })
    .flatMap(({ id, body: was }) => {
      const now = [...world.cases.values()].find((one) => {
        return one.id === id;
      });

      if (!now) {
        return [];
      }

      const old = free(from, was);
      const fresh = free(world, now.body);

      data.qpos.set(
        from.data.qpos.subarray(old.qpos, old.qpos + FREE.qpos),
        fresh.qpos
      );
      data.qvel.set(
        from.data.qvel.subarray(old.qvel, old.qvel + FREE.qvel),
        fresh.qvel
      );

      return [id];
    });

  from.hits.geoms.delete();
  from.hits.distances.delete();
  from.data.delete();
  from.model.delete();
  mujoco.mj_forward(model, data);
  carried.forEach((id) => {
    return grip({ world, id });
  });

  return world;
};

export { build };
