import type { RECIPES } from 'arm/training/constants';

import { arms } from './arms';
import { belts } from './belts';
import { draws } from './draws';
import { obstacles } from './obstacles';
import { pallets } from './pallets';
import type { Recipe } from './types';
import { walkers } from './walkers';

const EMPTY: Recipe = { stations: [], belts: [], pallets: [], obstacles: [] };

const recipe = ({
  seed,
  settings,
}: {
  seed: number;
  settings: typeof RECIPES;
}) => {
  const draw = draws({ seed });

  return [arms, belts, pallets, obstacles, walkers].reduce((made, step) => {
    return step({ made, draw, settings });
  }, EMPTY);
};

export { recipe };
export type { Recipe };
