import { REST } from 'arm/model/kinematics';
import { above } from 'arm/station/planner';
import { send, type Station, world } from 'arm/station/state';

/** Sends an arm with nothing left to do straight up, clear of the piles, then back to rest. */
const rest = (station: Station) => {
  const pad = station.telemetry?.pad;

  if (!pad) {
    return;
  }

  const clear = above(station.layout, world(station));

  send(station, [
    {
      do: 'move',
      to: { ...pad, at: { ...pad.at, y: Math.max(pad.at.y, clear) } },
      ease: 'leave',
    },
    { do: 'move', to: { at: REST, facing: 0 }, ease: 'swing' },
  ]);
};

export { rest };
