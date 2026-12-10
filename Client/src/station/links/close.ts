import type { Station } from 'arm/station/state';

const close = (station: Station) => {
  station.unlisten();
  station.link.close();
};

export { close };
