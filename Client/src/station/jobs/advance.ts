import { PACE } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/** Moves the plan being worked out on by `PACE` pauses, and lets it act once it's done (D177). */
const advance = (station: Station) => {
  for (let pause = 0; pause < PACE; pause += 1) {
    const now = station.planning;

    if (!now) {
      return;
    }

    // What a plan does once it's done may start the next one.
    if (now.steps.next().done && station.planning === now) {
      station.planning = null;
    }
  }
};

export { advance };
