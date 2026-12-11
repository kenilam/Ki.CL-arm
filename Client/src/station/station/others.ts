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
    /** The cases of the arm's world that moved since last asked, kept as where each was last said while the station has it, and whether any of them moved with nothing carrying it (D176). */
    moved: () => {
      const moved = station.link.moved();

      station.stirring = moved.some(({ id }) => {
        return id !== station.holding?.id;
      });

      moved.forEach((one) => {
        station.said.set(one.id, one);
      });
      [...station.said.keys()].forEach((id) => {
        if (
          !station.cases[id] &&
          station.holding?.id !== id &&
          !station.landing.has(id)
        ) {
          station.said.delete(id);
        }
      });

      return moved;
    },
  };
};

export { create };
