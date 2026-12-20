import { part as judge } from './judge';
import { part as limiter } from './limiter';
import { part as observation } from './observation';
import { part as rays } from './rays';
import { part as suction } from './suction';
import { part as tick } from './tick';

/** Every part the cases check, by the name of its file in `training/arm/cases` (D269). */
const PARTS = { judge, limiter, observation, rays, suction, tick };

export { PARTS };
