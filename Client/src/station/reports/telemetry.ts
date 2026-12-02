import type { Telemetry } from 'arm/protocol';
import { REST } from 'arm/model/kinematics';
import { say, send, type Station } from 'arm/station/state';

/** Where the arm is now; a homing arm is sent to rest once it has said so. */
const telemetry = (station: Station, report: Telemetry) => {
  station.telemetry = report;
  say(station, { type: 'telemetry', report });

  // An arm that outlived the last hub is on a revision this one never sent: number the next plan after it, or the arm refuses every plan until the count catches up.
  if (report.revision !== null && report.revision > station.revision) {
    station.revision = report.revision;
  }

  if (station.homing) {
    station.homing = false;
    send(station, [{ do: 'move', to: { at: REST, facing: 0 }, ease: 'swing' }]);
  }
};

export { telemetry };
