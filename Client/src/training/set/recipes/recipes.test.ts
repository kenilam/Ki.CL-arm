import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as edits from 'arm/edits';
import { childIndex } from 'arm/grid/child';
import { index } from 'arm/grid/hex';
import * as rooms from 'arm/hub/room';
import * as physics from 'arm/physics';
import * as pile from 'arm/pile';
import { floor } from 'arm/presets';
import type { Obstacle } from 'arm/protocol';
import { play } from 'arm/training/set/cells';
import { RECIPES } from 'arm/training/constants';

import { recipe } from '.';
import { known } from './known';

await physics.load();

const SEEDS = Array.from({ length: 20 }, (_, at) => {
  return at + 1;
});
const MADE = SEEDS.map((seed) => {
  return recipe({ seed, settings: RECIPES });
});

const size = ({ min, max }: Obstacle) => {
  return [max.x - min.x, max.y - min.y, max.z - min.z];
};

test('a seed gives the same recipe every time, and another seed another (D307)', () => {
  assert.deepEqual(recipe({ seed: 1, settings: RECIPES }), MADE[0]);
  assert.notDeepEqual(MADE[0], MADE[1]);
});

test("each floor passes the visitor's rules, its pallets only on arms that load a belt, each pile drawn from a seed of its own (D318 to D321)", () => {
  MADE.forEach((made, at) => {
    const standing = edits.before(known(made));

    assert.equal(
      rooms.overlapped({ ...standing, obstacles: [] }, standing),
      false,
      `seed ${SEEDS[at]}: nothing stands in an obstacle`
    );
    assert.ok(made.pallets.length > 0, `seed ${SEEDS[at]} gives work`);
    made.pallets.forEach(({ at: slot, to, count, seed }) => {
      assert.notEqual(index(to), index(slot.parent));
      assert.ok(count >= 1);
      assert.ok(count <= pile.capacity({ id: childIndex(slot), seed }));
    });
  });

  const pallets = MADE.flatMap(({ pallets }) => {
    return pallets;
  });

  assert.equal(
    new Set(
      pallets.map(({ seed }) => {
        return seed;
      })
    ).size,
    pallets.length
  );
});

test('obstacles come in every shape a visitor puts down, cones only at the set sizes and walkers at their heights (D321, D322)', () => {
  const obstacles = MADE.flatMap(({ obstacles }) => {
    return obstacles;
  });
  const cones = RECIPES.obstacles.cone.sizes.map(({ radius, height }) => {
    return [2 * radius, height, 2 * radius];
  });
  const [low, high] = RECIPES.walkers.height;

  assert.deepEqual(
    [
      ...new Set(
        obstacles.map(({ shape }) => {
          return shape;
        })
      ),
    ].toSorted(),
    ['block', 'cone', 'post', 'walker', 'wall']
  );
  obstacles
    .filter(({ shape }) => {
      return shape === 'cone';
    })
    .forEach((cone) => {
      assert.ok(
        cones.some((one) => {
          return one.every((value, axis) => {
            return Math.abs(value - size(cone)[axis]) < 1e-9;
          });
        }),
        cone.id
      );
    });
  obstacles
    .filter(({ shape }) => {
      return shape === 'walker';
    })
    .forEach((walker) => {
      const [, height] = size(walker);

      assert.ok(height >= low && height <= high, walker.id);
    });
});

test("a recipe's floor plays and gives its arms work, each cell naming the recipe's seed (D323)", () => {
  const cells = play({
    floor: floor({
      preset: recipe({ seed: 7, settings: RECIPES }),
      pick: (ids) => {
        return ids;
      },
    }),
    from: { floor: { seed: 7 }, queue: [], build: 0 },
    seconds: 10,
    marks: [],
  });

  assert.ok(cells.length > 0);
  assert.deepEqual(cells[0].origin.floor, { seed: 7 });
});
