import robot from 'arm/model/arm/robot.xml?raw';
import type { Box, Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';

import { body } from './body';
import { box } from './box';
import { cone } from './cone';
import { FREE, GROUPS, TICK } from './constants';
import { free } from './free';
import { grip } from './grip';
import { mujoco } from './mujoco';
import { park } from './park';
import { stands } from './stands';
import type { World } from './types';

const SHAPES = { block: box, post: box, cone, wall: box };

/** The floor everything stands on, so a case knocked off lands somewhere. */
const FLOOR = '<geom name="floor" type="plane" size="0 0 1"/>';

/** Where a free body's position and speed start in `qpos` and `qvel`. */
const address = ({ model }: World, at: number) => {
  const joint = model.body_jntadr[at];

  return { qpos: model.jnt_qposadr[joint], qvel: model.jnt_dofadr[joint] };
};

/**
 * The arm's world with `solids` round it. Each case stands where `solids`
 * puts it, except one welded to the pad in `from`, which stays where it
 * hangs, welded, and the cases in `kept`, which go on from where `from` has
 * them at the same speed (D183); the arm's joints carry over from `from`
 * too. `spares` are
 * bodies moved by hand, waiting below the floor for cases other worlds hold
 * (`show`), and `fixed` are such cases standing still, as boxes that never
 * move, for the planner's world (D178). Each obstacle is a body moved by
 * hand too, standing at its box's centre, so it can be moved without
 * building the world again (`shift`, D184).
 */
const build = ({
  solids: { obstacles, pallets, belts, cases },
  from,
  kept = [],
  spares = 0,
  fixed = [],
}: {
  solids: Solids;
  from: World | null;
  kept?: string[];
  spares?: number;
  fixed?: Box[];
}): World => {
  const names = obstacles.map((_obstacle, index) => {
    return `obstacle-${index}`;
  });
  const standing = obstacles.map((obstacle, index) => {
    const { pos, quat } = stands(obstacle);
    const [x, y, z] = [
      (obstacle.max.x - obstacle.min.x) / 2,
      (obstacle.max.y - obstacle.min.y) / 2,
      (obstacle.max.z - obstacle.min.z) / 2,
    ];
    const { asset, geom } = SHAPES[obstacle.shape]({
      box: { id: obstacle.id, min: { x: -x, y: -y, z: -z }, max: { x, y, z } },
      name: names[index],
      group: GROUPS.obstacles,
    });

    return {
      asset,
      geom: `<body name="${names[index]}" mocap="true" pos="${pos.join(' ')}" quat="${quat.join(' ')}">${geom}</body>`,
    };
  });
  const parts = [
    ...standing,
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
    ...fixed.map((one, index) => {
      return box({ box: one, name: `fixed-${index}`, group: GROUPS.standing });
    }),
  ];
  const waiting = Array.from({ length: spares }, (_unused, index) => {
    return `<body name="spare-${index}" mocap="true" pos="${park(index).join(' ')}"><geom name="spare-${index}" type="box" size="0.1 0.1 0.1" group="${GROUPS.standing}"/></body>`;
  });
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
          .join('')}${waiting.join('')}</worldbody><equality>${cases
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
    solids: { obstacles, pallets, belts, cases },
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
    spares: waiting.map((_spare, index) => {
      return {
        geom: named(mujoco.mjtObj.mjOBJ_GEOM, `spare-${index}`),
        mocap:
          model.body_mocapid[named(mujoco.mjtObj.mjOBJ_BODY, `spare-${index}`)],
      };
    }),
    shown: new Map(),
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

  const welded = [...from.cases.values()]
    .filter(({ weld }) => {
      return from.data.eq_active[weld];
    })
    .map(({ id }) => {
      return id;
    });
  const carried = [...from.cases.values()]
    .filter(({ id }) => {
      return welded.includes(id) || kept.includes(id);
    })
    .flatMap(({ id, body: was }) => {
      const now = [...world.cases.values()].find((one) => {
        return one.id === id;
      });

      if (!now) {
        return [];
      }

      const old = address(from, was);
      const fresh = address(world, now.body);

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

  free(from);
  mujoco.mj_forward(model, data);
  carried
    .filter((id) => {
      return welded.includes(id);
    })
    .forEach((id) => {
      return grip({ world, id });
    });

  return world;
};

export { build };
