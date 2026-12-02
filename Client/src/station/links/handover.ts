import type { Link } from 'arm/protocol';
import * as jobs from 'arm/station/jobs';
import * as reports from 'arm/station/reports';
import type { Station } from 'arm/station/state';

import { arrive } from './arrive';
import { greet } from './greet';

/** The new arm has answered: the station moves onto its link and hands it what the old one had. */
const handover = (station: Station, to: Link) => {
  // Where the old arm stood and how far into its job it was, before the greet clears the telemetry.
  const stood = station.telemetry?.joints;
  const step = jobs.current(station) ?? 0;
  const { holding, job } = station;

  station.unlisten();
  station.link.close();
  station.link = to;
  station.unlisten = station.link.listen((each) => {
    return reports.handle(station, each);
  });

  // Stopped and reset once more, now that the station listens: the arm's answers land here.
  greet(station);
  station.homing = false;

  // The new arm stands where the old one did, holding what it held, and carries the same job on from
  // the step the old one was on: no case put back, no swing home, no planning again.
  if (stood) {
    station.link.send({
      type: 'seed',
      arm: station.id,
      joints: stood,
      holding: holding?.id ?? null,
    });
  }

  arrive(station, to, { stood, step, job });
};

export { handover };
