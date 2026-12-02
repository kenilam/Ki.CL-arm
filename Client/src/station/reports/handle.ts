import type { Report } from 'arm/protocol';
import { REST } from 'arm/model/kinematics';
import { replan } from 'arm/station/jobs';
import { RESEND } from 'arm/station/constants';
import { note, say, send, type Station } from 'arm/station/state';

import { observe } from './observe';
import { progress } from './progress';
import { reconcile } from './reconcile';

/** Reads what the arm reports back into the station's picture of the cell. */
const handle = (station: Station, report: Report) => {
  switch (report.type) {
    case 'telemetry':
      station.telemetry = report;
      say(station, { type: 'telemetry', report });

      // An arm that outlived the last hub is on a revision this one never sent: number the next plan after it, or the arm refuses every plan until the count catches up.
      if (report.revision !== null && report.revision > station.revision) {
        station.revision = report.revision;
      }

      if (station.homing) {
        station.homing = false;
        send(station, [
          { do: 'move', to: { at: REST, facing: 0 }, ease: 'swing' },
        ]);
      }

      return;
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
      if (report.cause === 'sensor') {
        note(
          station,
          `${report.seen.join(', ')} in the way`,
          'warning',
          'planning again'
        );

        // A hold by contact names nothing the planner could route round: the physics stopped short of a
        // pose. The only answer is a new plan from where the arm is, now.
        if (report.seen.includes('contact')) {
          replan(station);

          return;
        }

        report.seen.forEach((id) => {
          return station.sensed.add(id);
        });
        station.dirty = true;
      }

      return;
    default:
      return;
  }
};

export { handle };
