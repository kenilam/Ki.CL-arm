import * as state from 'arm/station/state';

import { standing } from './standing';

/** A pallet gone from its slot, moved or deleted, takes its pile with it: the hub has it as the station last said (D178). */
const drop = (station: state.Station, id: string) => {
  const { side } = station.claims.get(id)!;

  standing(station, side).forEach((one) => {
    delete station.cases[one.id];
  });
  station.layout.pallets.splice(
    station.layout.pallets.findIndex((one) => {
      return one.id === id;
    }),
    1
  );
  station.claims.delete(id);
  state.show(station);
};

export { drop };
