import type { Station } from 'arm/station/state';

import { next } from './next';
import { replan } from './replan';
import { rethink } from './rethink';
import { retry } from './retry';
import { stuck } from './stuck';

/** The steps that start a plan, by name. */
const STEPS = { next, replan, stuck, retry, rethink };

/**
 * Starts again the plan a station was working out when it was saved, from
 * the station as it was saved: a plan partway through isn't data, so it's
 * worked out again by the step that started it (D190).
 */
const rework = ({
  station,
  by,
}: {
  station: Station;
  by: NonNullable<Station['planning']>['by'];
}) => {
  STEPS[by](station);
};

export { rework };
