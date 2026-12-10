import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Obstacle, Solids } from 'arm/protocol';
import { local } from 'arm/station/local';
import { childCentre } from 'arm/grid/child';
import { centre, neighbour } from 'arm/grid/hex';
import { create } from 'arm/hub/hub';
import * as physics from 'arm/physics';

await physics.load();

const A = { q: 0, r: 0 };
const END = neighbour(A, 0);
const FAR = { q: 6, r: 0 };

/** A floor of an arm, the belt past it to an arm at its end, and an arm far off, each arm's world's solids written down as it hears them. */
const floor = () => {
  const told = new Map<string, Omit<Solids, 'cases'>[]>();
  const hub = create({
    cells: [
      { hex: A, arm: 'arm-a' },
      { hex: END, arm: 'arm-end' },
      { hex: FAR, arm: 'arm-far' },
    ],
    lines: [{ id: 'belt', cells: [A, END] }],
    connect: (spec) => {
      const station = local(spec);
      const { solids } = station;

      told.set(spec.id, []);
      station.solids = (next) => {
        told.get(spec.id)!.push(next);
        solids(next);
      };

      return station;
    },
  });

  return { hub, told };
};

test("each arm's world hears what stands within its reach, at its own shape, in its frame", () => {
  const { hub, told } = floor();
  const { x, z } = centre(A);
  const cone: Obstacle = {
    id: 'cone',
    shape: 'cone',
    min: { x: x + 1, y: 0, z: z - 0.2 },
    max: { x: x + 1.4, y: 0.6, z: z + 0.2 },
  };
  const pallet = childCentre({ parent: A, slot: 3 });

  hub.block([cone], false);
  hub.place({
    id: 'p1',
    at: { parent: A, slot: 3 },
    to: A,
    queue: [],
    count: 0,
    cases: [],
  });
  hub.tick(1);

  const [heard] = told.get('arm-a')!;
  const [line] = hub.layouts().lines;

  assert.deepEqual(heard.obstacles, [
    {
      ...cone,
      min: { x: 1, y: 0, z: -0.2 },
      max: { x: 1.4, y: 0.6, z: 0.2 },
    },
  ]);
  assert.ok(
    heard.pallets.some(({ id, min, max }) => {
      return (
        id === 'p1' &&
        Math.abs((min.x + max.x) / 2 - (pallet.x - x)) < 1e-9 &&
        Math.abs((min.z + max.z) / 2 - (pallet.z - z)) < 1e-9
      );
    })
  );
  assert.deepEqual(
    heard.belts.map(({ id, yaw }) => {
      return { id, yaw };
    }),
    [{ id: line.id, yaw: -line.heading }]
  );
  assert.deepEqual(told.get('arm-far')![0].obstacles, []);
});

test("an arm's world hears again only once what stands round it changes", () => {
  const { hub, told } = floor();
  const { x, z } = centre(A);
  const block: Obstacle = {
    id: 'block',
    shape: 'block',
    min: { x: x + 1, y: 0, z: z - 0.2 },
    max: { x: x + 1.4, y: 0.6, z: z + 0.2 },
  };

  hub.block([block], false);
  hub.tick(1);
  hub.tick(1);

  assert.equal(told.get('arm-a')!.length, 1);

  hub.block([{ ...block, yaw: Math.PI / 4 }], true);
  hub.tick(1);

  assert.equal(told.get('arm-a')!.length, 2);
  assert.equal(told.get('arm-a')![1].obstacles[0].yaw, Math.PI / 4);
});
