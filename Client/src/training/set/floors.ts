import { PRESETS } from 'arm/presets';
import { RECIPES } from 'arm/training/constants';

import { recipe } from './recipes';
import type { Settings } from './types';

const numbers = ({
  task,
  tasks,
  settings,
}: {
  task: number;
  tasks: number;
  settings: Settings;
}) => {
  return Array.from({ length: settings.floors }, (_unused, index) => {
    return task + index * tasks;
  });
};

const numbered = ({
  number,
  settings,
}: {
  number: number;
  settings: Settings;
}) => {
  const preset = PRESETS[Math.floor(number / settings.presets)];
  const seed = settings.first + number;

  return preset
    ? { preset, from: { preset: preset.id } }
    : { preset: recipe({ seed, settings: RECIPES }), from: { seed } };
};

export { numbered, numbers };
