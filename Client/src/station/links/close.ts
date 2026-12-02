import type { Station } from 'arm/station/state';

const close = (station: Station) => {
  station.unlisten();
  station.link.close();
  station.dialling?.stop();
  station.dialling?.link.close();
};

export { close };
