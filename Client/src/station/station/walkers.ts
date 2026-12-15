import type { Walking } from 'arm/protocol';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    /** The people walking within the arm's reach, which its world stands on bodies of their own (D188); one that has left can be named in the log again. */
    walkers: (walking: Walking[]) => {
      station.walkers = walking;
      station.met.forEach((id) => {
        if (
          !walking.some((one) => {
            return one.id === id;
          })
        ) {
          station.met.delete(id);
        }
      });
      station.link.walkers(walking);
    },
  };
};

export { create };
