import type { Station } from 'arm/station/state';

// A plan got in: whatever was refused before it is superseded, not to be sent again.
const loaded = (station: Station) => {
  station.resend = false;
};

export { loaded };
