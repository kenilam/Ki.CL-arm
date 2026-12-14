import assert from 'node:assert/strict';
import { test } from 'node:test';

import { gunzip, gzip } from './gzip';
import { LARGEST } from './largest';

test('a save comes back as it was gzipped', async () => {
  const raw = new Uint8Array(100_000).map((_, at) => {
    return at % 7;
  });
  const zipped = await gzip(raw);

  assert.ok(zipped.byteLength < raw.byteLength / 10, `${zipped.byteLength}`);
  assert.deepEqual(await gunzip(zipped), raw);
});

test('a save that inflates past the largest message is refused, however small it was sent (D201)', async () => {
  const zipped = await gzip(new Uint8Array(LARGEST + 1));

  assert.ok(zipped.byteLength < 1024 * 1024, `${zipped.byteLength}`);
  await assert.rejects(gunzip(zipped), /inflates past/);
});
