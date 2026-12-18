import type { floor } from 'arm/presets';
import type { RECIPES } from 'arm/training/constants';

import type { draws } from './draws';

type Recipe = Parameters<typeof floor>[0]['preset'];

type Step = {
  made: Recipe;
  draw: ReturnType<typeof draws>;
  settings: typeof RECIPES;
};

export type { Recipe, Step };
