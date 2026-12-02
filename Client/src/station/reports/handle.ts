import type { Report } from 'arm/protocol';
import { RESEND } from 'arm/station/constants';
import { note, type Station } from 'arm/station/state';

import { held } from './held';
import { observe } from './observe';
import { progress } from './progress';
import { reconcile } from './reconcile';
import { telemetry } from './telemetry';

/** Reads what the arm reports back into the station's picture of the cell. */
const handle = (station: Station, report: Report) => {
  switch (report.type) {
    case 'telemetry':
      return telemetry(station, report);
    case 'loaded':
      // A plan got in: whatever was refused before it is superseded, not to be sent again.
      station.resend = false;

      return;
    case 'rejected':
      note(station, 'refused', 'error', report.reason);
      reconcile(station);
      station.resend = true;
      station.resendAt = station.clock + RESEND;

      return;
    case 'progress':
      return progress(station, report);
    case 'done':
      if (station.job?.revision === report.revision) {
        station.job = null;
      }

      return;
    case 'seen':
      return observe(station, report);
    case 'held':
      return held(station, report);
    default:
      return;
  }
};

export { handle };
