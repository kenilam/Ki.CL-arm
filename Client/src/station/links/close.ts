import * as physics from 'arm/physics';
import type { Station } from 'arm/station/state';

const close = (station: Station) => {
  station.unlisten();
  station.link.close();
  physics.free(station.scratch);
  physics.free(station.trial);
};

export { close };
