import type { Hub } from 'arm/hub/state';

import { floor } from './floor';

/** Lays every line on the floor; what rides a line still laid stays on it. */
const lay = (hub: Hub) => {
  hub.floor = floor(hub);
  hub.floor.forEach(({ id }) => {
    hub.riders.set(id, hub.riders.get(id) ?? []);
  });
  [...hub.riders.keys()]
    .filter((id) => {
      return !hub.floor.some((found) => {
        return found.id === id;
      });
    })
    .forEach((id) => {
      hub.riders.delete(id);
      hub.running.delete(id);
    });
};

export { lay };
