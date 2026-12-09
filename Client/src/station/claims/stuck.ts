import * as state from 'arm/station/state';

/** Says once why this arm leaves a pallet it would work: no belt its way, or its belt running over the slot. */
const stuck = (
  station: state.Station,
  key: 'under_belt' | 'unrouted',
  pallet: string
) => {
  if (station.stuck.has(pallet)) {
    return;
  }

  station.stuck.add(pallet);
  state.note(station, key, 'error', { pallet });
};

export { stuck };
