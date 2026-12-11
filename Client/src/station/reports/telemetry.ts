import type { Telemetry } from 'arm/protocol';
import { REST } from 'arm/model/kinematics';
import { TRAIL } from 'arm/station/constants';
import { say, send, type Station } from 'arm/station/state';

/** Where the arm is now; a homing arm is sent to rest once it has said so. The pad's path goes on its trail, except while it backs off along it (D176). */
const telemetry = (station: Station, report: Telemetry) => {
  station.telemetry = report;
  say(station, { type: 'telemetry', report });

  // An arm that outlived the last hub is on a revision this one never sent: number the next plan after it, or the arm refuses every plan until the count catches up.
  if (report.revision !== null && report.revision > station.revision) {
    station.revision = report.revision;
  }

  const last = station.trail.at(-1)?.at;
  const { at } = report.pad;

  if (
    station.backing === null &&
    (!last ||
      Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) >= TRAIL.step)
  ) {
    station.trail = [...station.trail, report.pad].slice(
      -Math.round(TRAIL.length / TRAIL.step)
    );
  }

  if (station.homing) {
    station.homing = false;
    send(station, [{ do: 'move', to: { at: REST, facing: 0 }, ease: 'swing' }]);
  }
};

export { telemetry };
