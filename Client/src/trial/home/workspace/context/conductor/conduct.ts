import type { Solid } from 'arm/trial/home/workspace/context/solid';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';

import { ask } from './ask';
import { busy } from './busy';
import { create } from './create';
import { flush } from './flush';
import { frame } from './frame';
import { sense } from './sense';
import type { Frame, Planner } from './types';

/**
 * Runs the arm's work: the clicked cases in turn, each job planned whole
 * before the arm moves, the pad walked along each plan's waypoints, picking
 * and setting down as it goes. Plans come from `planners`: `arm` for the ones
 * the arm waits on, `background` for trying refused cases again, so a slow
 * refusal there never holds the arm up.
 *
 * The arm plans against `sense`, the obstacles it knows of. When they
 * change, it keeps going while the rest of its job stays clear, and holds
 * and plans the rest again from where it is once it doesn't. A case asked
 * for while it works changes only the moves after the one under way, unless
 * that one would bury it.
 *
 * `frame` is called once a frame and says where to drive the pad; `flush`
 * hands over what happened since it was last called. `resting` is a case's
 * turn as it's drawn, for it to keep on the pad and the belt.
 */
const conduct = ({
  world,
  planners,
  resting,
}: {
  world: World;
  planners: { arm: Planner; background: Planner };
  resting: (own: Case) => number;
}) => {
  const conductor = create({ world, planners, resting });

  return {
    ask: (id: string) => {
      return ask(conductor, id);
    },
    busy: () => {
      return busy(conductor);
    },
    flush: () => {
      return flush(conductor);
    },
    frame: (input: Frame) => {
      return frame(conductor, input);
    },
    sense: (obstacles: Solid[], moved: boolean) => {
      return sense(conductor, obstacles, moved);
    },
    state: conductor.state,
  };
};

export { conduct };
