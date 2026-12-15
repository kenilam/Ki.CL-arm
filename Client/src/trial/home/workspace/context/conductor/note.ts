import type { Note } from 'arm/trial/home/workspace/context/spec';

import { emit } from './emit';
import type { Conductor } from './state';
import type { Level } from './types';

const note = (
  conductor: Conductor,
  context: Note['context'],
  values: Note['values'],
  level: Level
) => {
  return emit(conductor, { type: 'note', note: { context, values }, level });
};

export { note };
