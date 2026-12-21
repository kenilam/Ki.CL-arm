import type { Saved } from 'arm/controller/state';
import type { Thread } from 'arm/station/serve';

import { goal } from 'arm/training/goal';

type Station = Parameters<typeof goal>[0]['station'];

/** The goal `thread`'s rules arm works toward, as each tick saves it, its station saved again only when the plan's revision changes. */
const aiming = (thread: Thread) => {
  let known: { revision?: number; station: Station } | null = null;

  return (saved: Saved) => {
    const revision = saved.plan?.revision;
    const station =
      known && known.revision === revision
        ? known.station
        : thread.station.save({ worlds: false });

    known = { revision, station };

    return goal({ ...saved, station });
  };
};

export { aiming };
