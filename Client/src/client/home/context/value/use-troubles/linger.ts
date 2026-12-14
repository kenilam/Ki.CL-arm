import { LINGER } from './constants';

// One clock per arm, started again by each of its moments (D180).
const linger = (settle: (arm: string) => void) => {
  const clocks = new Map<string, ReturnType<typeof setTimeout>>();

  return (arm: string) => {
    clearTimeout(clocks.get(arm));
    clocks.set(
      arm,
      setTimeout(() => {
        settle(arm);
      }, LINGER)
    );
  };
};

export { linger };
