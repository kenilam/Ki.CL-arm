import { order } from 'arm/station/planner';
import { type Station, world } from 'arm/station/state';

/** How many cases stand in the way of `target`. */
const inWay = (station: Station, target: string) => {
  return order(world(station), target).length - 1;
};

export { inWay };
