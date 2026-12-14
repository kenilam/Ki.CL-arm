import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GraphQLError } from 'graphql';

import { database } from 'arm/shared/slots/fixture.js';
import { LEASE, Slots } from 'arm/shared/slots/model.js';

import { free } from './free.js';
import { reserve } from './reserve.js';

database();

const lapsed = () => {
  return new Date(Date.now() - 1000);
};

const reason = (result: PromiseSettledResult<string>) => {
  return result.status === 'rejected' && result.reason instanceof GraphQLError
    ? result.reason.extensions.reason
    : result.status;
};

describe('reserve', () => {
  it('takes the lowest free slot for 30 seconds and gives its floor id', async () => {
    const floor = await reserve({ userGUID: 'a', slots: 2 });
    const slot = await Slots.findById(1).lean();

    assert.equal(slot?.floor, floor);
    assert.equal(slot?.userGUID, 'a');
    assert.equal(slot?.claimed, false);
    assert.ok(slot.expiresAt.getTime() <= Date.now() + LEASE);
    assert.ok(slot.expiresAt.getTime() > Date.now() + LEASE - 1000);
    assert.equal(await free({ slots: 2 }), 1);
  });

  it('refuses a visitor once every slot is held', async () => {
    await reserve({ userGUID: 'a', slots: 1 });

    const [refused] = await Promise.allSettled([
      reserve({ userGUID: 'b', slots: 1 }),
    ]);

    assert.equal(reason(refused), 'full');
  });

  it('refuses a second slot to a visitor who holds one', async () => {
    await reserve({ userGUID: 'a', slots: 2 });

    const [refused] = await Promise.allSettled([
      reserve({ userGUID: 'a', slots: 2 }),
    ]);

    assert.equal(reason(refused), 'busy');
    assert.equal(await free({ slots: 2 }), 1);
  });

  it('takes back a number whose lease has lapsed, even one a runner claimed', async () => {
    await Slots.create({
      _id: 1,
      floor: 'lapsed',
      userGUID: 'a',
      claimed: true,
      expiresAt: lapsed(),
    });

    const floor = await reserve({ userGUID: 'b', slots: 1 });
    const slot = await Slots.findById(1).lean();

    assert.equal(slot?.userGUID, 'b');
    assert.equal(slot?.floor, floor);
    assert.equal(slot?.claimed, false);
  });

  it("doesn't hold a visitor out with their own lapsed lease", async () => {
    await Slots.create({
      _id: 2,
      floor: 'lapsed',
      userGUID: 'a',
      claimed: false,
      expiresAt: lapsed(),
    });

    await reserve({ userGUID: 'a', slots: 2 });

    const held = await Slots.find({ userGUID: 'a' }).lean();

    assert.deepEqual(
      held.map(({ _id }) => {
        return _id;
      }),
      [1]
    );
  });

  it('counts only leases that have not lapsed', async () => {
    await Slots.create({
      _id: 1,
      floor: 'lapsed',
      userGUID: 'a',
      claimed: false,
      expiresAt: lapsed(),
    });

    assert.equal(await free({ slots: 2 }), 2);
  });

  it('gives each slot to one of many visitors reserving at once', async () => {
    await Slots.create({
      _id: 2,
      floor: 'lapsed',
      userGUID: 'z',
      claimed: false,
      expiresAt: lapsed(),
    });

    const results = await Promise.allSettled(
      Array.from({ length: 10 }, (_, index) => {
        return reserve({ userGUID: `visitor-${index}`, slots: 3 });
      })
    );
    const reasons = results.map(reason);

    assert.equal(
      reasons.filter((value) => {
        return value === 'fulfilled';
      }).length,
      3
    );
    assert.equal(
      reasons.filter((value) => {
        return value === 'full';
      }).length,
      7
    );
    assert.equal(await Slots.countDocuments(), 3);
    assert.equal(await free({ slots: 3 }), 0);
  });

  it('gives one slot to a visitor reserving many times at once', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => {
        return reserve({ userGUID: 'a', slots: 3 });
      })
    );
    const reasons = results.map(reason);

    assert.equal(
      reasons.filter((value) => {
        return value === 'fulfilled';
      }).length,
      1
    );
    assert.equal(
      reasons.filter((value) => {
        return value === 'busy';
      }).length,
      4
    );
    assert.equal(await Slots.countDocuments(), 1);
  });
});
