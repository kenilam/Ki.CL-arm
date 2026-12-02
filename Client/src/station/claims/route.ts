import * as hex from 'arm/grid/hex';
import type { Station } from 'arm/station/state';

/** The belt line past here that goes on to `to`, if one does. */
const route = (station: Station, to: hex.Hex) => {
  return station.layout.belts.find(({ downstream }) => {
    return downstream.some((cell) => {
      return hex.index(cell) === hex.index(to);
    });
  });
};

export { route };
