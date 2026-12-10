import * as claims from 'arm/station/claims';
import type { Case } from 'arm/station/spec';
import * as state from 'arm/station/state';

/** A pile the visitor set anew, as by typing a pallet's count: it takes the place of the one the station holds on that pallet, its cases given from the pallet's centre (D178). */
const pile = (station: state.Station, id: string, cases: Case[]) => {
  const claim = station.claims.get(id);

  if (!claim) {
    return;
  }

  claims.standing(station, claim.side).forEach((one) => {
    delete station.cases[one.id];
  });
  claims.stack(station, cases, claim.side);
  state.show(station);
};

export { pile };
