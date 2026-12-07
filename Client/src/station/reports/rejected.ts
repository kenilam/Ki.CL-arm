import type { Report } from 'arm/protocol';
import { RESEND } from 'arm/station/constants';
import { note, type Station } from 'arm/station/state';

import { reconcile } from './reconcile';

const rejected = (
  station: Station,
  report: Extract<Report, { type: 'rejected' }>
) => {
  note(station, 'refused', 'error', report.reason);
  reconcile(station);
  station.resend = true;
  station.resendAt = station.clock + RESEND;
};

export { rejected };
