import { LEASE, Slots, type Slot } from 'arm/shared/slots/model.js';

const ahead = () => {
  return new Date(Date.now() + LEASE);
};

/** Claims the floor's lease for its one socket, in one write that matches only while the lease is live and nobody has claimed it (D194). */
export async function claim({ floor }: Pick<Slot, 'floor'>): Promise<boolean> {
  const { matchedCount } = await Slots.updateOne(
    { floor, claimed: false, expiresAt: { $gt: new Date() } },
    { $set: { claimed: true, expiresAt: ahead() } }
  );

  return matchedCount === 1;
}

/** Keeps a claimed lease 30 s ahead. A lease that has lapsed isn't the floor's any more, even before the TTL monitor removes it. */
export async function renew({ floor }: Pick<Slot, 'floor'>): Promise<boolean> {
  const { matchedCount } = await Slots.updateOne(
    { floor, claimed: true, expiresAt: { $gt: new Date() } },
    { $set: { expiresAt: ahead() } }
  );

  return matchedCount === 1;
}

/** Frees the slot once the floor ends. */
export async function release({ floor }: Pick<Slot, 'floor'>): Promise<void> {
  await Slots.deleteOne({ floor });
}
