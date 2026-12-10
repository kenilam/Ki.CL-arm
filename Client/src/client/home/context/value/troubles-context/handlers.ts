import { linger } from './linger';
import type { Events, Handlers, Trouble } from './types';
import type { useStore } from './use-store';

// A state lasts from the hub's event that opens it, worded by the note that follows it, to the event that closes it; a belt's stop is its own two notes. Any other warning or error is a moment (D142), and an arm's moments leave together once it has said none for a while (D180).
const handlers = ({
  change,
  opening,
  settle,
}: Pick<ReturnType<typeof useStore>, 'change' | 'opening' | 'settle'>) => {
  let written = 0;
  const restart = linger(settle);

  const state = (arm: string, id: string, trouble?: Trouble) => {
    change(arm, ({ moments, states }) => {
      const next = new Map(states);

      if (trouble) {
        next.set(id, trouble);
      } else {
        next.delete(id);
      }

      return { moments, states: next };
    });
  };

  const HANDLERS: Handlers = {
    alarm: (arm) => {
      opening.current.set(arm, 'stop');
    },
    calm: (arm) => {
      state(arm, 'stop');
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
