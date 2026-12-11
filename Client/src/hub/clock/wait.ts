import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

/** Picks the units that run this tick, under the cap, nearest the view first (D187). */
const wait = (hub: Hub) => {
  hub.waiting = cap.pick({ ranked: cap.order(hub), cap: hub.cap });
};

export { wait };
