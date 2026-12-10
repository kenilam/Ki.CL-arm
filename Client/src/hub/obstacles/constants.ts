import * as arm from 'arm/model/arm';
import * as solver from 'arm/model/solvers/arm';
import { RANGE } from 'arm/controller/constants';

const LINK = solver.lengths({ description: arm.MODEL });

// How far from its base a box can matter to an arm: the arm stretched out, and its sensors' range past the pad, which also covers a held case's overhang.
const HEARS = LINK.upper + LINK.fore + LINK.hand + RANGE;

export { HEARS };
