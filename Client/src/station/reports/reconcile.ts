import { cancel, letGo } from 'arm/station/jobs';
import { note, show, type Station, world } from 'arm/station/state';
import { remove } from 'arm/station/world';

/**
 * The arm's word on what is on its pad beats the station's: after a refusal
 * the station takes the arm's `holding` as its own, so the next plan is not
 * refused for the same reason. A case the that the station had
 * standing in the cell comes off the cell; one the station thought held
 * that the arm says is gone is dropped from the picture, and said.
 */
const reconcile = (station: Station) => {
  const truth = station.telemetry?.holding ?? null;
  const own = station.holding?.id ?? null;

  if (truth === own) {
    return;
  }

  if (truth) {
    const standing = station.cases[truth];

    if (!standing) {
      // Nothing to plan with: no size, no place it came from. The arm keeps it, and the operator is told.
      note(station, 'unknown', 'error');
      cancel(station);
      station.resend = false;

      return;
    }

    station.holding = standing;
    station.cases = remove(world(station), truth).cases;
    note(station, 'not_planned', 'warning', { case: truth });
  } else if (station.policy) {
    letGo(station);
  } else {
    note(station, 'lost', 'warning', { case: own! });
    station.holding = null;
  }

  show(station);
};

export { reconcile };
