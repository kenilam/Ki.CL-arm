import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Partials
import { childCentre } from './child';
import {
  centre,
  facing,
  heading,
  INRADIUS,
  neighbour,
  opposite,
  SIDES,
} from './hex';
import {
  clash,
  free,
  held,
  layout,
  line,
  onBelt,
  PALLET,
  reaches,
  SLOT,
  slot,
  stretch,
  under,
} from './layout';

describe('the grid', () => {
  test('puts neighbours two inradii apart, one per side, each facing back', () => {
    const home = { q: 2, r: -1 };

    for (const side of SIDES) {
      const next = neighbour(home, side);
      const a = centre(home);
      const b = centre(next);

      assert.ok(
        Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - 2 * INRADIUS) < 1e-9
      );
      assert.equal(facing(home, next), side);
      assert.equal(facing(next, home), opposite(side));
      assert.ok(
        Math.abs(Math.atan2(b.z - a.z, b.x - a.x) - heading(side)) < 1e-9
      );
    }

    assert.equal(facing(home, { q: 4, r: 0 }), undefined);
  });

  test('puts a child slot one slot out from its parent, through its side', () => {
    const parent = { q: 1, r: 1 };
    const at = childCentre({ parent, slot: 2 });
    const from = centre(parent);

    assert.ok(Math.abs(Math.hypot(at.x - from.x, at.z - from.z) - SLOT) < 1e-9);
    assert.ok(
      SLOT + PALLET.size[0] / 2 < 2.2,
      'a pallet on a slot is within reach'
    );
  });
});

describe('a station layout', () => {
  const footprint = ([x, , z]: [number, number, number]) => {
    return {
      min: { x: x - PALLET.size[0] / 2, z: z - PALLET.size[2] / 2 },
      max: { x: x + PALLET.size[0] / 2, z: z + PALLET.size[2] / 2 },
    };
  };

  const apart = (a: ReturnType<typeof footprint>, b: typeof a) => {
    return (
      a.max.x <= b.min.x ||
      b.max.x <= a.min.x ||
      a.max.z <= b.min.z ||
      b.max.z <= a.min.z
    );
  };

  test('keeps the buffer and every free slot off one another and off the line', () => {
    for (const side of SIDES) {
      const home = { q: 0, r: 0 };
      const made = layout({
        belts: [
          stretch(line('line', [home, neighbour(home, side)]), home, {
            end: false,
            downstream: [],
          }),
        ],
      });
      const [belt] = made.belts;
      const boards = [
        ...(made.buffer ? [made.buffer] : []),
        ...SIDES.filter((each) => {
          return free(made, each);
        }).map(slot),
      ].map(footprint);

      assert.ok(boards.length >= 4, `side ${side}: ${boards.length} slots`);
      boards.forEach((a, i) => {
        return boards.slice(i + 1).forEach((b) => {
          return assert.ok(apart(a, b), `side ${side}: slots overlap`);
        });
      });

      for (const distance of [belt.zone[0], ...belt.drops, belt.zone[1]]) {
        const { x, z } = onBelt(belt, distance);

        boards.forEach((board) => {
          return assert.ok(
            x < board.min.x - belt.width / 2 ||
              x > board.max.x + belt.width / 2 ||
              z < board.min.z - belt.width / 2 ||
              z > board.max.z + belt.width / 2,
            `line at ${heading(side)} crosses a pallet at ${distance} m`
          );
        });
      }

      belt.drops.forEach((distance) => {
        const { x, z } = onBelt(belt, distance);

        assert.ok(Math.hypot(x, z) < 2, 'a drop is within reach');
      });
    }
  });

  test('an arm works a line only beside it, not past either end', () => {
    const home = { q: 0, r: 0 };
    const next = neighbour(home, 0);
    const made = line('line', [home, next]);

    assert.ok(reaches(made, home));
    assert.ok(reaches(made, next));
    assert.ok(
      reaches(made, neighbour(home, 1)),
      'across the belt from the first arm'
    );
    assert.ok(!reaches(made, neighbour(next, 0)), 'past the end of the belt');
    assert.ok(!reaches(made, neighbour(home, 3)), 'before its start');
    assert.ok(!reaches(made, neighbour(home, 5)), 'too far to the side');
  });
  describe('with a case waiting at the end of a belt (D172)', () => {
    const home = { q: 0, r: 0 };
    const made = layout({
      belts: [
        stretch(line('line', [neighbour(home, 3), home]), home, {
          end: true,
          downstream: [],
        }),
      ],
    });
    const [belt] = made.belts;
    const size: [number, number, number] = [0.4, 0.3, 0.4];
    const waiting = {
      at: { ...onBelt(belt, belt.pick), y: belt.height + size[1] / 2 },
      size,
    };
    const covered = SIDES.filter((side) => {
      return under(belt, side);
    });

    test('a case on the belt holds no slot, though it lies over one', () => {
      const off = { belts: [], cases: [waiting], outbound: [], pallets: [] };

      assert.ok(held(off).length > 0, 'over a slot');
      assert.deepEqual(held({ ...off, belts: made.belts }), []);
    });

    test('a change counts only the slots it newly puts under a belt', () => {
      assert.ok(covered.length > 0, 'the belt covers a slot');
      assert.deepEqual(clash({ held: covered, next: made, now: made }), []);
      assert.deepEqual(
        clash({
          held: covered,
          next: made,
          now: { belts: [], buffer: null, shared: made.shared },
        }),
        covered
      );
    });

    test('a change that shares a held slot with an arm beside it clashes (D244)', () => {
      const open = SIDES.filter((side) => {
        return !covered.includes(side) && !made.shared.includes(side);
      });

      assert.ok(open.length > 0, 'a slot off the belt');
      assert.deepEqual(
        clash({
          held: open,
          next: { ...made, shared: [...made.shared, open[0]] },
          now: made,
        }),
        [open[0]]
      );
      assert.deepEqual(
        clash({
          held: open,
          next: { ...made, shared: [...made.shared, open[0]] },
          now: { ...made, shared: [...made.shared, open[0]] },
        }),
        [],
        'shared before the change'
      );
    });
  });
});
