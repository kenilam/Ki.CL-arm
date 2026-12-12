import { randomUUID } from 'node:crypto';

import { mongo } from 'mongoose';

import * as errors from '@/errors.js';

import { Slots, type Slot } from './model.js';

/** How long a lease lasts unless the runner renews it. */
export const LEASE = 30_000;

// A number another floor holds is passed over; a visitor who holds another slot is busy.
const held = (error: unknown) => {
  const key =
    error instanceof mongo.MongoServerError && error.code === 11000
      ? error.keyPattern
      : undefined;

  if (key?.userGUID) {
    throw errors.TooManyRequests({ reason: 'busy' });
  }

  if (!key?._id) {
    throw error;
  }

  return false;
};

// One write takes the number only while its lease has lapsed, so two reservations never both get it.
const claim = async ({
  number,
  slots,
  now,
  lease,
}: {
  number: number;
  slots: number;
  now: Date;
  lease: Omit<Slot, '_id'>;
}): Promise<string> => {
  if (number > slots) {
    throw errors.TooManyRequests({ reason: 'full' });
  }

  const taken = await Slots.updateOne(
    { _id: number, expiresAt: { $lte: now } },
    { $set: lease },
    { upsert: true }
  ).then(() => {
    return true;
  }, held);

  return taken ? lease.floor : claim({ number: number + 1, slots, now, lease });
};

/** Takes the lowest free slot for the visitor and gives the id of the floor that will hold it. */
export async function reserve({
  userGUID,
  slots,
}: {
  userGUID: Slot['userGUID'];
  slots: number;
}): Promise<string> {
  const now = new Date();

  // Kept till the TTL monitor's next pass, a lapsed lease would hold its visitor out.
  await Slots.deleteOne({ userGUID, expiresAt: { $lte: now } });

  if (await Slots.exists({ userGUID })) {
    throw errors.TooManyRequests({ reason: 'busy' });
  }

  return claim({
    number: 1,
    slots,
    now,
    lease: {
      floor: randomUUID(),
      userGUID,
      expiresAt: new Date(now.getTime() + LEASE),
    },
  });
}
