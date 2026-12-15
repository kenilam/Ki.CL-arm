import { emit } from './emit';
import type { Conductor } from './state';

const unpark = (conductor: Conductor, target: string) => {
  conductor.state.parked.delete(target);
  emit(conductor, { type: 'unpark', target });
};

export { unpark };
