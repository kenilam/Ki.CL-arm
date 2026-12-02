import type { Hub } from 'arm/hub/state';

/** Takes a pallet off the floor, unless an arm is working it. */
const remove = (hub: Hub, id: string) => {
  const target = hub.targets.get(id);

  if (target && !target.claimed) {
    hub.targets.delete(id);
  }
};

export { remove };
