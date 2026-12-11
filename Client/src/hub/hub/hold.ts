import type { Hub } from 'arm/hub/state';

/** Holds the floor, or lets it go on: the visitor is dragging a change to its stations (D163). */
const create = (hub: Hub) => {
  return {
    hold: (on: boolean) => {
      hub.held = on;
    },
    held: () => {
      return hub.held;
    },
  };
};

export { create };
