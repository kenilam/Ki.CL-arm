import type { Hub } from 'arm/hub/state';

/** Takes a pallet off the floor. One an arm is working drains: its queue empties, so the arm finishes the case it's on, and it goes once the arm puts it back. */
const remove = (hub: Hub, id: string) => {
  const target = hub.targets.get(id);

  if (!target) {
    return;
  }

  if (!target.claimed) {
    hub.targets.delete(id);

    return;
  }

  target.queue = [];
  target.leaving = true;
  target.version += 1;
};

export { remove };
