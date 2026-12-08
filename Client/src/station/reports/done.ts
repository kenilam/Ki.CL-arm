import type { Report } from 'arm/protocol';
import type { Station } from 'arm/station/state';

const done = (station: Station, report: Extract<Report, { type: 'done' }>) => {
  if (station.job?.revision === report.revision) {
    station.job = null;
  }
};

export { done };
