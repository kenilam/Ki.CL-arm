import { dropped } from './dropped';
import { rest } from './rest';
import { set } from './set';
import { timing } from './timing';
import { touch } from './touch';

/** The cases at the judge's edges (D269), each just inside or past one of its bars, or showing one of its rules. */
const edges = () => {
  return [...set(), ...timing(), ...touch(), ...dropped(), ...rest()];
};

export { edges };
