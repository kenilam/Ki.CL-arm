import { SAG } from 'arm/station/constants';

import type { Station } from './station';

/** How much higher this arm's swings go: `SAG` for an arm with a body behind its telemetry, nothing for a model. */
const headroom = (station: Station) => {
  return station.telemetry?.target ? SAG : 0;
};

export { headroom };
