import type { Refusal } from 'arm/trial/home/workspace/context/planner';

import { emit } from './emit';
import { note } from './note';
import type { Conductor } from './state';

const refuse = (
  conductor: Conductor,
  target: string,
  { across, id, reason }: Refusal
) => {
  conductor.state.parked.set(target, across);
  emit(conductor, { type: 'refuse', target, across });
  note(
    conductor,
    `${reason === 'room' ? 'no_room' : 'no_path'}${across.length ? '_across' : ''}${id !== target ? '_waits' : ''}`,
    { across: across.join(', '), id, target },
    'error'
  );
};

export { refuse };
