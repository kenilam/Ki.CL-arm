import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box } from 'arm/protocol';
import * as physics from 'arm/physics';
import { GROUPS, PARK } from 'arm/physics/constants';
import { park } from 'arm/physics/park';
import { RECIPES } from 'arm/training/constants';
import { fresh } from 'arm/training/scene';

import { most, names, parked, type Stock } from '.';

await physics.load();

const STOCK: Stock = {
  cases: 5,
  pallets: 2,
  belts: 3,
  boxes: 4,
  cones: RECIPES.obstacles.cone.sizes.map((size, count) => {
    return { ...size, count };
  }),
  spares: 3,
  walkers: 2,
};

const rounded = (numbers: number[]) => {
  return numbers.map((number) => {
    return Number(number.toFixed(9));
  });
};

const kinds = (world: physics.World) => {
  const { model } = world;
  const { mujoco } = physics;
  const geoms = Array.from({ length: model.ngeom }, (_unused, at) => {
    return {
      name: mujoco.mj_id2name(model, mujoco.mjtObj.mjOBJ_GEOM.value, at) ?? '',
      mesh: model.geom_type[at] === mujoco.mjtGeom.mjGEOM_MESH.value,
    };
  });
  const named = (kind: string) => {
    return geoms.filter(({ name }) => {
      return name.startsWith(`${kind}-`);
    });
  };

  return {
    cases: world.parked.length,
    boxes: named('obstacle').filter(({ mesh }) => {
      return !mesh;
    }).length,
    cones: named('obstacle').filter(({ mesh }) => {
      return mesh;
    }).length,
    pallets: named('pallet').length,
    belts: named('belt').length,
    spares: named('spare').length,
    walkers: named('walker').length,
  };
};

test('a scene from a stock holds as many bodies of each kind as the stock says, the case bodies exactly (D324 to D326)', () => {
  const world = fresh(parked(STOCK));

  assert.deepEqual(kinds(world), {
    cases: 5,
    boxes: 4,
    cones: 3,
    pallets: 2,
    belts: 3,
    spares: 3,
    walkers: 2,
  });
  physics.free(world);

  [3, 17].forEach((cases) => {
    const counted = fresh(parked({ ...STOCK, cases }));

    assert.equal(counted.parked.length, cases);
    physics.free(counted);
  });
});

test("the stock's solids wait on the spares' grid after the spares and walkers, a box at a spare's side and a cone at its set size (D327)", () => {
  const { solids } = parked(STOCK);
  const standing = [...solids.obstacles, ...solids.pallets, ...solids.belts];
  const sizes = ({ min, max }: Box) => {
    return rounded([max.x - min.x, max.y - min.y, max.z - min.z]);
  };

  assert.deepEqual(
    standing.map(({ min, max }) => {
      return rounded([
        (min.z + max.z) / 2,
        (min.x + max.x) / 2,
        (min.y + max.y) / 2,
      ]);
    }),
    standing.map((_box, index) => {
      return park(STOCK.spares + STOCK.walkers + index);
    })
  );
  standing
    .filter((box) => {
      return !('shape' in box && box.shape === 'cone');
    })
    .forEach((box) => {
      assert.deepEqual(sizes(box), Array(3).fill(PARK.side));
    });
  assert.deepEqual(
    solids.obstacles
      .filter(({ shape }) => {
        return shape === 'cone';
      })
      .map((cone) => {
        const [across, up] = sizes(cone);

        return { radius: across / 2, height: up };
      }),
    [
      RECIPES.obstacles.cone.sizes[1],
      RECIPES.obstacles.cone.sizes[2],
      RECIPES.obstacles.cone.sizes[2],
    ]
  );
});

test('nothing in a scene from a stock meets anything over a second of play, and nothing but the arm and the floor stands within 99 m of the base (D327)', () => {
  const world = fresh(parked(STOCK));
  const { model, data } = world;
  const { mujoco } = physics;
  const floor = mujoco.mj_name2id(
    model,
    mujoco.mjtObj.mjOBJ_GEOM.value,
    'floor'
  );
  const waiting = Array.from({ length: model.ngeom }, (_unused, at) => {
    return at;
  }).filter((at) => {
    return model.geom_group[at] !== GROUPS.arm && at !== floor;
  });
  const places = () => {
    return waiting.map((at) => {
      return rounded(Array.from(data.geom_xpos.subarray(at * 3, at * 3 + 3)));
    });
  };
  const before = places();
  const touches = Array.from({ length: 500 }, () => {
    mujoco.mj_step(model, data);

    return data.ncon;
  });

  assert.ok(
    before.every((place) => {
      return Math.hypot(...place) > 99;
    })
  );
  assert.deepEqual(
    touches.filter((count) => {
      return count > 0;
    }),
    []
  );
  assert.deepEqual(places(), before);
  physics.free(world);
});

test("the most of several stocks is each kind's most, and each cone size's most (D304, D325)", () => {
  const cone = (radius: number, height: number, count: number) => {
    return { radius, height, count };
  };

  assert.deepEqual(
    most([
      {
        ...STOCK,
        cases: 9,
        walkers: 0,
        cones: [cone(0.35, 1, 1), cone(0.15, 0.4, 2)],
      },
      { ...STOCK, belts: 7, cones: [cone(0.15, 0.4, 1), cone(0.2, 0.7, 1)] },
    ]),
    {
      ...STOCK,
      cases: 9,
      belts: 7,
      cones: [cone(0.15, 0.4, 2), cone(0.2, 0.7, 1), cone(0.35, 1, 1)],
    }
  );
});

test("a stock's names are its scene's, each obstacle's saying whether it's a box or a cone of which size (D324)", () => {
  const world = fresh(parked(STOCK));
  const { model, solids } = world;
  const { mujoco } = physics;
  const listed = names(STOCK);
  const obstacle = (name: string) => {
    return solids.obstacles[Number(name.split('-')[1])];
  };

  [
    ...listed.cases,
    ...listed.spares,
    ...listed.walkers,
    ...listed.pallets,
    ...listed.belts,
    ...listed.boxes,
  ].forEach((name) => {
    assert.ok(
      [mujoco.mjtObj.mjOBJ_BODY, mujoco.mjtObj.mjOBJ_GEOM].some((kind) => {
        return mujoco.mj_name2id(model, kind.value, name) !== -1;
      }),
      name
    );
  });
  listed.boxes.forEach((name) => {
    assert.equal(obstacle(name).shape, 'block');
  });
  listed.cones.forEach(({ radius, height, names: cones }) => {
    cones.forEach((name) => {
      const { shape, min, max } = obstacle(name);

      assert.equal(shape, 'cone');
      assert.deepEqual(rounded([(max.x - min.x) / 2, max.y - min.y]), [
        radius,
        height,
      ]);
    });
  });
  assert.deepEqual(
    listed.cones.map(({ names: cones }) => {
      return cones.length;
    }),
    STOCK.cones.map(({ count }) => {
      return count;
    })
  );
  physics.free(world);
});
