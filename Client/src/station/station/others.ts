import type { Other } from 'arm/station/events';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    /** The cases other worlds and the hub hold within reach, which the arm's world shows at once and the planner's world takes, standing still, before the next step (D178). */
    others: (cases: Other[], room: number) => {
      station.others = cases;
      station.room = room;
      station.link.others(cases, room);
    },
    /** The cases of the arm's world that moved since last asked. */
    moved: () => {
      return station.link.moved();
    },
  };
};

export { create };
