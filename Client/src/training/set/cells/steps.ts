import type { Saved } from 'arm/controller/state';
import type { Goal } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

import { moves } from './moves';
import { nears } from './nears';

/** Whether a tick starts a step of the job toward `goal` (D376, D418): the rules arm starts a move of a new kind, or reaches a start near its set-down. Both are followed on every tick, whichever answers. */
const steps = ({ thread, marks }: { thread: Thread; marks: number[] }) => {
  const moved = moves();
  const near = nears({ thread, marks });

  return ({ saved, goal }: { saved: Saved; goal: Goal }) => {
    const move = moved(saved);
    const neared = near({ saved, goal });

    return move || neared;
  };
};

export { steps };
