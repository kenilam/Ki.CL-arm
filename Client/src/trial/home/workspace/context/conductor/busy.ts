import type { Conductor } from './state';

const busy = ({ pending, state }: Conductor) => {
  return (
    state.targets.length > 0 ||
    state.job !== null ||
    state.holding !== null ||
    pending.next !== null
  );
};

export { busy };
