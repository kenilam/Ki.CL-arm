import type { Hub, Riding } from 'arm/hub/state';

/** Puts cases on a line, as after the floor is built again with cases still riding. */
const ride = (hub: Hub, line: string, riding: Riding[]) => {
  if (hub.riders.has(line)) {
    hub.riders.set(line, [...riding]);
  }
};

export { ride };
