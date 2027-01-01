import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { forward, type Layer, read } from '.';

const FOLDER = path.resolve(
  import.meta.dirname,
  '../../../../training/arm/policy'
);

const bytes = (name: string) => {
  return new Uint8Array(readFileSync(path.join(FOLDER, name))).buffer;
};

const { layers, tolerance } = JSON.parse(
  readFileSync(path.join(FOLDER, 'policy.json'), 'utf8')
) as { layers: Layer[]; tolerance: number };

test("gives the numbers PyTorch gives for the committed observations, within the network's own tolerance (D352, D374)", () => {
  const network = read({ layers, numbers: bytes('policy.bin') });
  const check = new Float32Array(bytes('check.bin'));
  const width = layers[0].shape[1];
  const out = layers[layers.length - 1].shape[0];
  const count = check.length / (width + out);
  const gaps = Array.from({ length: count }, (_, row) => {
    const start = count * width + row * out;

    return forward(
      network,
      Array.from(check.subarray(row * width, (row + 1) * width))
    ).map((value, index) => {
      return Math.abs(value - check[start + index]);
    });
  }).flat();

  assert.equal(gaps.length, 32 * 6);
  assert.ok(Math.max(...gaps) <= tolerance, `${Math.max(...gaps)}`);
});

test('stops on an observation of another length than the policy reads', () => {
  assert.throws(() => {
    forward(read({ layers, numbers: bytes('policy.bin') }), [0]);
  }, /reads 1971 numbers, not 1/);
});
