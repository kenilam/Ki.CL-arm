import type { Hub } from 'arm/hub/state';

/** The events since last asked. */
const drain = (hub: Hub) => {
  const out = hub.events;

  hub.events = [];

  return out;
};

export { drain };
