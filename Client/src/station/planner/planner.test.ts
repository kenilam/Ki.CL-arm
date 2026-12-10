import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Box } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';
import { cell, LAYOUT, WORLD } from 'arm/station/fixture';
import { clears, finish, order, plan } from 'arm/station/planner';
import { BUFFER, type World } from 'arm/station/spec';
import { stable } from 'arm/station/stability';
import { extent, place, remove } from 'arm/station/world';
import * as physics from 'arm/physics';

await physics.load();

const [BELT] = LAYOUT.belts;
const REST = forward(HOME);

describe('planner', () => {
  test('a free case on top goes straight to the belt', () => {
    const result = finish(
      plan(LAYOUT, WORLD, { target: '2-1-0', belt: BELT }, REST)
    );

    assert.ok('moves' in result, JSON.stringify(result));
    assert.equal(result.moves.length, 1);
    assert.equal(result.moves[0].to, BELT.id);
    assert.equal(result.world.cases['2-1-0'], undefined);
  });

  test('a buried case has the cases above it moved to the buffer first, each set down stable', () => {
    const result = finish(
      plan(LAYOUT, WORLD, { target: '0-1-1', belt: BELT }, REST)
    );

    assert.ok('moves' in result, JSON.stringify(result));
    assert.ok(result.moves.length > 1);
    assert.ok(
      result.moves.slice(0, -1).every(({ to }) => {
        return to === BUFFER;
      })
    );
    assert.equal(result.moves.at(-1)?.to, BELT.id);

    result.moves.slice(0, -1).forEach(({ id }) => {
      const placed = extent(result.world.cases[id]);

      assert.ok(stable(LAYOUT, result.world, placed, id), `${id} unstable`);
    });
  });

  test('every move picks, then places, and ends on the case set down', () => {
    const result = finish(
      plan(LAYOUT, WORLD, { target: '0-1-1', belt: BELT }, REST)
    );

    assert.ok('moves' in result, JSON.stringify(result));
    result.moves.forEach(({ waypoints }) => {
      const actions = waypoints.flatMap(({ action }) => {
        return action ? [action] : [];
      });

      assert.deepEqual(actions, ['pick', 'place']);
      assert.equal(waypoints.at(-1)?.action, 'place');
    });
  });

  test('a beam lowered onto the pile refuses the cases under it, and names the beam', () => {
    const box = extent(WORLD.cases['2-1-0']);
    const beam: Box = {
      id: 'beam',
      min: { x: box.min.x - 0.3, y: box.max.y + 0.02, z: box.min.z },
      max: { x: box.max.x + 0.3, y: box.max.y + 0.17, z: box.max.z },
    };
    const result = finish(
      plan(
        LAYOUT,
        cell({ ...WORLD, obstacles: [beam] }),
        { target: '2-1-0', belt: BELT },
        REST
      )
    );

    assert.ok('refused' in result, JSON.stringify(result));
    assert.deepEqual(result.refused.across, ['beam']);
  });

  test('a buffer whose pile would fall takes nothing set aside, though its spots pass the rules', () => {
    const [x, , z] = LAYOUT.buffer ?? [0, 0, 0];
    // Most of it past the case under it: the station's rules never stood it so, and physics tips it over.
    const leaning = cell({
      ...WORLD,
      cases: {
        ...WORLD.cases,
        under: {
          id: 'under',
          mass: 10,
          size: [0.4, 0.3, 0.4],
          at: { x: x + 0.3, y: 0.294, z: z + 0.3 },
          yaw: 0,
        },
        leaning: {
          id: 'leaning',
          mass: 10,
          size: [0.4, 0.3, 0.4],
          at: { x: x + 0.54, y: 0.594, z: z + 0.3 },
          yaw: 0,
        },
      },
    });
    const result = finish(
      plan(LAYOUT, leaning, { target: '0-1-1', belt: BELT }, REST)
    );

    assert.ok('refused' in result, JSON.stringify(result));
    assert.equal(result.refused.reason, 'room');
  });

  test('a case moved out of the way never goes back in it, so every pick is clear', () => {
    const lowest = Object.keys(WORLD.cases).sort((a, b) => {
      return WORLD.cases[a].at.y - WORLD.cases[b].at.y;
    });
    let state = WORLD;
    let pad = REST;
    let facing = 0;
    let planned = 0;

    lowest.forEach((target) => {
      if (!state.cases[target]) {
        return;
      }

      const result = finish(
        plan(LAYOUT, state, { target, belt: BELT }, pad, {
          facing,
        })
      );

      if ('refused' in result) {
        return;
      }

      let cell: World = state;

      result.moves.forEach(({ at, facing: turned, id, to }) => {
        assert.deepEqual(
          order(cell, id),
          [id],
          `${id} picked from under a case`
        );

        const own = cell.cases[id];

        cell = remove(cell, id);

        if (to === BUFFER) {
          cell = place(
            { ...cell, cases: { ...cell.cases, [id]: own } },
            id,
            at,
            turned
          );
        }
      });

      const last = result.moves.at(-1)?.waypoints.at(-1);

      state = result.world;
      pad = last?.target ?? pad;
      facing = last?.facing ?? facing;
      planned += 1;
    });

    assert.ok(planned > 1, `${planned} planned`);
  });

  test('a queued case in the way goes straight to the belt, not the buffer', () => {
    const first = finish(
      plan(LAYOUT, WORLD, { target: '0-1-1', belt: BELT }, REST)
    );

    assert.ok('moves' in first, JSON.stringify(first));

    const [above] = first.moves;
    const result = finish(
      plan(LAYOUT, WORLD, { target: '0-1-1', belt: BELT }, REST, {
        reserved: { [above.id]: BELT },
      })
    );

    assert.ok('moves' in result, JSON.stringify(result));
    assert.equal(
      result.moves.find(({ id }) => {
        return id === above.id;
      })?.to,
      BELT.id
    );
  });

  test('a job clears the obstacles it was planned for, and not one moved onto its way', () => {
    const result = finish(
      plan(LAYOUT, WORLD, { target: '2-1-0', belt: BELT }, REST)
    );

    assert.ok('moves' in result, JSON.stringify(result));

    const box = extent(WORLD.cases['2-1-0']);
    const onIt: Box = {
      id: 'moved',
      min: { x: box.min.x, y: box.max.y + 0.3, z: box.min.z },
      max: { x: box.max.x, y: box.max.y + 0.45, z: box.max.z },
    };
    const check = (obstacles: Box[]) => {
      return clears(
        result.moves,
        { move: 0, step: 0 },
        REST,
        undefined,
        WORLD.cases,
        obstacles,
        cell({ ...WORLD, obstacles }).scratch
      );
    };

    assert.ok(check([]));
    assert.ok(!check([onIt]));
  });
});
