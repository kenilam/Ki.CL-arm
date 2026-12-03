import { REST } from './constants';
import { solve } from './solve';

const rest = solve(REST, 0, 0);

if (!rest) {
  throw new Error('The arm cannot reach its rest pose');
}

/** Where the arm rests: the pad up and in front of the base. */
const HOME = rest;

export { HOME };
