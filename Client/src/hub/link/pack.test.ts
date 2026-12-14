import assert from 'node:assert/strict';
import { test } from 'node:test';

import { neighbour } from 'arm/grid/hex';
import { create } from 'arm/hub/hub';
import type { Outbound } from 'arm/hub/worker';
import * as physics from 'arm/physics';
import { local } from 'arm/station/local';

import { pack, unpack } from './pack';

await physics.load();

const A = { q: 0, r: 0 };
const B = neighbour(A, 0);

test("a floor's layouts come back as they were sent, their sets included", (t) => {
  const hub = create({
    cells: [
      { hex: A, arm: 'arm-a' },
      { hex: B, arm: 'arm-b' },
    ],
    lines: [],
    connect: local,
  });

  t.after(() => {
    hub.close();
  });

  const sent: Outbound[] = [
    { type: 'built' },
    {
      type: 'layouts',
      edit: 3,
      ...hub.layouts(),
      structure: {
        ...hub.layouts().structure,
        leaving: { cells: new Set(['0,0']), lines: new Set() },
      },
    },
  ];
  const received = unpack(pack(sent));

  assert.deepEqual(received, sent, 'the layouts round trip');
});

test('maps, bytes, fractions and negatives come back as they were; an undefined field is left out', () => {
  const sent = {
    type: 'save',
    told: new Map([
      ['arm-a', 'one'],
      ['arm-b', 'two'],
    ]),
    bytes: new Uint8Array([0, 1, 254, 255]),
    at: { x: -1.25, y: 0.1 + 0.2, z: 1e-12 },
    nested: [new Set([new Map([['k', [1, 2]]])])],
    missing: undefined,
    none: null,
  };
  const { missing: _, ...kept } = sent;
  const received = unpack(pack(sent)) as Record<string, unknown>;

  assert.deepEqual(received, kept, 'everything but the undefined field');
  assert.ok(!('missing' in received), 'the undefined field is gone');
});

test('an undefined field inside a map or a set is left out too', () => {
  const sent = {
    targets: new Map([['0,0/0', { id: '0,0/0', seed: undefined }]]),
    seen: new Set([{ id: 'a', seed: undefined }]),
  };

  assert.deepEqual(unpack(pack(sent)), {
    targets: new Map([['0,0/0', { id: '0,0/0' }]]),
    seen: new Set([{ id: 'a' }]),
  });
});
