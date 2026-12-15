import { REST } from 'arm/trial/home/workspace/context/arm';

import { solve } from './solve';

const HOME = solve(REST, 0, 0);

export { HOME };
