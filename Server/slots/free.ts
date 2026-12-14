import { Slots } from 'arm/shared/slots/model.js';

// The TTL monitor removes a lapsed lease up to a minute late, so only live leases count.
export async function free({ slots }: { slots: number }): Promise<number> {
  const held = await Slots.countDocuments({ expiresAt: { $gt: new Date() } });

  return Math.max(0, slots - held);
}
