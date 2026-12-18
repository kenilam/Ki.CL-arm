import type { CELLS } from 'arm/training/constants';

import type { Stock } from './stock';

type Settings = Record<keyof typeof CELLS, number>;

type Counts = {
  task: number;
  tasks: number;
  build: string;
  settings: Settings;
  cells: number;
  stock: Stock;
};

export type { Counts, Settings };
