import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { local } from 'arm/controller/local';
import { create } from 'arm/hub';

import { floor, PRESETS } from '.';

// A hub built from `preset`, an in-process controller for each arm, and its notes as they come.
const build = (preset: (typeof PRESETS)[number]) => {
  const { cells, lines, pallets } = floor(preset);
  const wires = new Map<string, ReturnType<typeof local>>();
  const hub = create({
    cells,
    lines,
    connect: (arm) => {
      const wire = local(arm);

      wires.set(arm, wire);

      return wire;
    },
    feed: (arm, boxes) => {
      return wires.get(arm)?.feed(boxes);
    },
  });

  cells.forEach(({ hex }) => {
    return hub.load(hex);
  });
  pallets.forEach(hub.place);

  const notes: string[] = [];
  const run = (seconds: number, until: () => boolean) => {
    for (let at = 0; at < seconds && !until(); at += 1 / 60) {
      wires.forEach((wire) => {
        return wire.tick(1 / 60);
      });
      hub.tick(1 / 60);
      hub.drain().forEach(({ arm, event }) => {
        return event.type === 'note'
          ? notes.push(
              `${arm}: ${[event.text, event.detail].filter(Boolean).join(' ')}`
            )
          : null;
      });
    }
  };

  return { hub, notes, pallets, run };
};

describe('the presets', () => {
  test('build each pile from its slot and count, the same every time', () => {
    PRESETS.forEach((preset) => {
      const [first, again] = [floor(preset), floor(preset)];

      preset.pallets.forEach(({ count }, index) => {
        assert.equal(first.pallets[index].cases.length, count, preset.id);
        assert.deepEqual(
          first.pallets[index].cases,
          again.pallets[index].cases
        );
      });
    });
  });

  test('build a draft from the cases left on each pallet, leaving out one with none', () => {
    const [preset] = PRESETS.filter(({ pallets }) => {
      return pallets.length > 1;
    });
    const full = floor(preset);
    const [first, second] = full.pallets;
    const left = floor(preset, {
      [first.id]: first.cases.slice(0, 2),
      [second.id]: [],
    });

    assert.deepEqual(
      left.pallets.map(({ id, cases }) => {
        return [id, cases.length];
      }),
      [[first.id, 2]]
    );
  });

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
          return notes.includes(`${end}: set ${top.id} down own pallet`);
        });

        assert.ok(
          notes.includes(`${end}: set ${top.id} down own pallet`),
          `${preset.id} ${id}\n${notes.join('\n')}`
        );
      });
    });
  });
});
