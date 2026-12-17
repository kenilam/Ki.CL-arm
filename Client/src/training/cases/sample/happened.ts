import type { Saved } from 'arm/controller/state';

/** Whether the arm picked a case, set one down or stopped, as a touch, a sighting or a stall stops it, between `was` and `now`. */
const happened = (was: Saved, now: Saved) => {
  return (
    was.holding !== now.holding ||
    (was.stopping === null && now.stopping !== null) ||
    (was.state !== 'held' && now.state === 'held')
  );
};

export { happened };
