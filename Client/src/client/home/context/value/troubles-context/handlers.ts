import { linger } from './linger';
import type { Events, Handlers } from './types';
import type { useStore } from './use-store';

// A state lasts from the hub's event that opens it, worded by the note that follows it, to the event that closes it; a belt's stop is its own two notes. Any other warning or error is a moment (D142), and an arm's moments leave together once it has said none for a while (D180).
const handlers = ({
  change,
  opening,
  settle,
  state,
}: Pick<
  ReturnType<typeof useStore>,
  'change' | 'opening' | 'settle' | 'state'
>) => {
  let written = 0;
  const restart = linger(settle);

  const HANDLERS: Handlers = {
    // The alarm takes the place of the warning of a P0 the arm was answering (D176).
    alarm: (arm) => {
      state(arm, 'answer');
      opening.current.set(arm, 'stop');
    },
    calm: (arm) => {
      state(arm, 'stop');
    },
    answer: (arm) => {
      opening.current.set(arm, 'answer');
    },
    answered: (arm) => {
      state(arm, 'answer');
    },
    refuse: (arm, { target }) => {
      opening.current.set(arm, `case:${target}`);
    },
    unpark: (arm, { target }) => {
      state(arm, `case:${target}`);
    },
    note: (arm, { type: _, ...note }) => {
      written += 1;

      const trouble = { ...note, arm, at: Date.now(), id: written };
      const opened = opening.current.get(arm);

      opening.current.delete(arm);

      if (opened) {
        return state(arm, opened, trouble);
      }

      if (note.key === 'belt_stopped' || note.key === 'belt_running') {
        return state(
          arm,
          'belt',
          note.key === 'belt_stopped' ? trouble : undefined
        );
      }

      if (note.level === 'error' || note.level === 'warning') {
        restart(arm);
        change(arm, ({ moments, states }) => {
          return { moments: [...moments, trouble], states };
        });
      }
    },
  };

  return <K extends keyof Events>(
    arm: string,
    event: Events[K] & { type: K }
  ) => {
    HANDLERS[event.type]?.(arm, event);
  };
};

export { handlers };
