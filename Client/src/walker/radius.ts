import { BODY } from './constants';
import type { Walker } from './types';

/** Half the square round a walker from above: a set share of their height, so a taller walker is wider too (D188). */
const radius = ({ height }: Pick<Walker, 'height'>) => {
  return (height * BODY.radius) / BODY.height;
};

export { radius };
