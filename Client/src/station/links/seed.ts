import type { Joints } from 'arm/protocol';
import type { Station } from 'arm/station/state';

/** Tells the arm on the station's link where the one before it stood and what it held. */
const seed = (station: Station, stood: Joints | undefined) => {
  if (!stood) {
    return;
  }

  station.link.send({
    type: 'seed',
    arm: station.id,
    joints: stood,
    holding: station.holding?.id ?? null,
  });
};

export { seed };
