import type { Saved } from 'arm/controller/state';
import { type Goal, measure } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

/** Whether `thread`'s rules arm reaches a start near its set-down on a tick (D418): while it holds its goal's case, its `place` begins, or the judge's distance from the case to its spot first comes within one of `marks`, in metres. */
const nears = ({ thread, marks }: { thread: Thread; marks: number[] }) => {
  let placed = false;
  let left: number | null = null;

  return ({
    saved: { plan, step, holding },
    goal,
  }: {
    saved: Pick<Saved, 'plan' | 'step' | 'holding'>;
    goal: Goal;
  }) => {
    const before = left;
    const placing = placed;
    const held = goal.case !== null && holding === goal.case;

    placed = held && plan?.instructions[step]?.do === 'place';
    left = held
      ? measure({ reading: thread.link.read(goal.case), goal, picked: true })
      : null;

    const now = left;
    const crossed =
      before !== null &&
      now !== null &&
      marks.some((mark) => {
        return now <= mark && before > mark;
      });

    return crossed || (placed && !placing);
  };
};

export { nears };
