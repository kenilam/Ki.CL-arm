import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { TICK } from 'arm/physics/constants';
import { local } from 'arm/station/local';
import { create } from 'arm/hub';

import { floor, PRESETS } from '.';
import * as physics from 'arm/physics';

await physics.load();

const build = (preset: (typeof PRESETS)[number]) => {
  const { cells, lines, pallets } = floor(preset);
  const hub = create({ cells, lines, connect: local });

  cells.forEach(({ hex }) => {
    return hub.load(hex);
  });
  pallets.forEach(hub.place);

  const notes: string[] = [];
  const run = (seconds: number, until: () => boolean) => {
    for (let at = 0; at < seconds && !until(); at += 8 * TICK) {
      hub.tick(8);
      hub.drain().forEach(({ arm, event }) => {
        return event.type === 'note'
          ? notes.push(
              `${arm}: ${[event.key, event.values?.case, event.values?.pallet].filter(Boolean).join(' ')}`
            )
          : null;
      });
    }
  };

  return { hub, notes, pallets, run };
};

describe('the presets', () => {
  test('deliver a case from every pallet to the arm at the end of its belt', () => {
    PRESETS.forEach((preset) => {
      const { hub, notes, pallets, run } = build(preset);

      assert.equal(hub.board.targets().length, pallets.length, preset.id);

      pallets.forEach(({ id, cases, to }) => {
        const top = cases.reduce((high, one) => {
          return one.at.y > high.at.y ? one : high;
        });
        const end = preset.stations.find(({ hex }) => {
          return hex.q === to.q && hex.r === to.r;
        })!.arm;

        hub.plan(id, { queue: [top.id] });
        run(120, () => {
          return notes.includes(`${end}: received ${top.id}`);
        });

        assert.ok(
          notes.includes(`${end}: received ${top.id}`),
          `${preset.id} ${id}\n${notes.join('\n')}`
        );
      });
    });
  });
});
