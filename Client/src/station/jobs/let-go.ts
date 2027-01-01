import { show, type Station } from 'arm/station/state';

/** The policy's valve let the case go before its job was done: the case is back in the cell where the arm's world has it, for the station to take as any case knocked loose (D178). */
const letGo = (station: Station) => {
  const own = station.holding;
  const pose = own && station.said.get(own.id);

  station.holding = null;

  if (own && pose) {
    station.cases = { ...station.cases, [own.id]: { ...own, at: pose.at } };
  }

  show(station);
};

export { letGo };
