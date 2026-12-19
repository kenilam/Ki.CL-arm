import robot from 'arm/model/arm/robot.xml?raw';
import type { Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { BODY } from 'arm/walker/constants';

import { body } from './body';
import { box } from './box';
import { built } from './built';
import { cone } from './cone';
import { FREE, GROUPS, PARK, POOL, TICK } from './constants';
import { free } from './free';
import { grip } from './grip';
import { mujoco } from './mujoco';
import { park } from './park';
import { shelf } from './shelf';
import { stands } from './stands';
import { still } from './still';
import type { World } from './types';

const SHAPES = { block: box, post: box, cone, wall: box };

/** What a case body is built as before a case is put on it: a small box on its own, parked (D184). */
const PARKED = {
  id: '',
  mass: 1,
  min: { x: -0.05, y: -0.05, z: -0.05 },
  max: { x: 0.05, y: 0.05, z: 0.05 },
};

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
 * too. `spares` are bodies moved by hand, waiting below the floor for
 * cases other worlds hold (`show`, D178), and `walkers` bodies moved by hand
 * wait there too for people walking near the arm (`walk`, D188), each a
 * capsule a person's size in a group of its own. Each obstacle is a body moved by
 * hand too, standing at its box's centre, and the world keeps a pool of case
 * bodies, at least as many as `from` kept and a power of two, the ones with
 * no case parked, so obstacles can move and cases come and go without
 * building it again, and the worlds an arm builds come in few sizes
 * (`take`, D184). A training scene gives the pool's size as `pool`, which
 * it keeps exactly, never fewer than its cases (D326).
 */
const build = ({
  solids: { obstacles, pallets, belts, cases },
  from,
  kept = [],
  spares = 0,
  walkers = 0,
  pool: given,
}: {
  solids: Solids;
  from: World | null;
  kept?: string[];
  spares?: number;
  walkers?: number;
  pool?: number;
}): World => {
  const room =
    given === undefined
      ? Math.max(
          POOL.least,
          from ? from.cases.size + from.parked.length : 0,
          2 ** Math.ceil(Math.log2(Math.max(1, cases.length)))
        )
      : Math.max(given, cases.length);
  const pool = Array.from({ length: room }, (_unused, index) => {
    return `case-${index}`;
  });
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
  ];
  const waiting = Array.from({ length: spares }, (_unused, index) => {
    return `<body name="spare-${index}" mocap="true" pos="${park(index).join(' ')}"><geom name="spare-${index}" type="box" size="${PARK.side / 2} ${PARK.side / 2} ${PARK.side / 2}" group="${GROUPS.standing}"/></body>`;
  });
  const people = Array.from({ length: walkers }, (_unused, index) => {
    return `<body name="walker-${index}" mocap="true" pos="${park(spares + index).join(' ')}"><geom name="walker-${index}" type="capsule" size="${BODY.radius} ${BODY.height / 2 - BODY.radius}" group="${GROUPS.walkers}"/></body>`;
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
          .join('')}${pool
          .map((name, index) => {
            return index < cases.length
              ? body({ box: cases[index], name })
              : body({ box: PARKED, name, parked: true });
          })
          .join(
            ''
          )}${waiting.join('')}${people.join('')}</worldbody><equality>${pool
          .map((name) => {
            return `<weld name="${name}" body1="${arm.MODEL.tool.link}" body2="${name}" active="false"/>`;
          })
          .join('')}</equality>`
      )
  );
  const data = new mujoco.MjData(model);

  built.count += 1;
  const named = (type: { value: number }, name: string) => {
    return mujoco.mj_name2id(model, type.value, name);
  };
  const member = (name: string) => {
    const at = named(mujoco.mjtObj.mjOBJ_BODY, name);

    return {
      geom: model.body_geomadr[at],
      body: at,
      weld: named(mujoco.mjtObj.mjOBJ_EQUALITY, name),
    };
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
        const { geom, ...rest } = member(pool[index]);

        return [geom, { id, ...rest }];
      })
    ),
    parked: pool.slice(cases.length).map(member),
    pad: named(mujoco.mjtObj.mjOBJ_BODY, arm.MODEL.tool.link),
    spares: waiting.map((_spare, index) => {
      return {
        geom: named(mujoco.mjtObj.mjOBJ_GEOM, `spare-${index}`),
        mocap:
          model.body_mocapid[named(mujoco.mjtObj.mjOBJ_BODY, `spare-${index}`)],
      };
    }),
    shown: new Map(),
    walkers: people.map((_walker, index) => {
      const at = named(mujoco.mjtObj.mjOBJ_BODY, `walker-${index}`);

      return {
        geom: named(mujoco.mjtObj.mjOBJ_GEOM, `walker-${index}`),
        body: at,
        mocap: model.body_mocapid[at],
      };
    }),
    walking: new Map(),
  };

  model.opt.timestep = TICK;
  world.parked.forEach(({ body: at }) => {
    return still({ world, body: at, centre: shelf(at) });
  });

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
