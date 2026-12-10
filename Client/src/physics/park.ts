import { PARK } from './constants';

/** Where spare `index` waits, in MuJoCo's axes. */
const park = (index: number) => {
  return [
    (index % PARK.row) * PARK.spacing,
    Math.floor(index / PARK.row) * PARK.spacing,
    PARK.depth,
  ];
};

export { park };
