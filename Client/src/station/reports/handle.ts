import type { Report } from 'arm/protocol';
import type { Station } from 'arm/station/state';

import { done } from './done';
import { held } from './held';
import { loaded } from './loaded';
import { progress } from './progress';
import { rejected } from './rejected';
import { resumed } from './resumed';
import { telemetry } from './telemetry';

type Reports = { [K in Report['type']]: Extract<Report, { type: K }> };

type Handlers = {
  [K in keyof Reports]?: (station: Station, report: Reports[K]) => void;
};

const HANDLERS: Handlers = {
  telemetry,
  loaded,
  rejected,
  progress,
  done,
  held,
  resumed,
};

/** Reads what the arm reports back into the station's picture of the cell. */
const handle = <K extends keyof Reports>(
  station: Station,
  report: Reports[K] & { type: K }
) => {
  return HANDLERS[report.type]?.(station, report);
};

export { handle };
