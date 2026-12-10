import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DECK } from 'arm/station/constants';
import { LAYOUT, WORLD } from 'arm/station/fixture';
import { stable, supported } from 'arm/station/stability';

describe('stability', () => {
  test("a case in mid-air is not stable; one on the buffer's boards is", () => {
    const at = (y: number) => {
      return {
        min: { x: -0.15, y, z: 1.362 },
        max: { x: 0.15, y: y + 0.3, z: 1.662 },
      };
    };

    assert.equal(stable(LAYOUT, WORLD, at(0.6)), false);
    assert.equal(stable(LAYOUT, WORLD, at(DECK)), true);
  });

  test('a case stands with three quarters of its base on the cases under it, its centre over the gap between them or not', () => {
    const box = ({ x, y, width }: { x: number; y: number; width: number }) => {
      return {
        min: { x, y, z: 0 },
        max: { x: x + width, y: y + 0.3, z: 0.4 },
      };
    };
    const under = [
      box({ x: 0, y: DECK, width: 0.3 }),
      box({ x: 0.31, y: DECK, width: 0.3 }),
    ];

    assert.equal(
      supported(box({ x: 0.1, y: DECK + 0.3, width: 0.41 }), under),
      true
    );
    assert.equal(
      supported(box({ x: 0.3, y: DECK + 0.3, width: 0.6 }), under),
      false
    );
  });

  test('off every pallet is not stable', () => {
    assert.equal(
      stable(LAYOUT, WORLD, {
        min: { x: 3, y: DECK, z: 3 },
        max: { x: 3.3, y: DECK + 0.3, z: 3.3 },
      }),
      false
    );
  });
});
