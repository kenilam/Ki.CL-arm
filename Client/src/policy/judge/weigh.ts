import { NUMBERS } from 'arm/policy/numbers';
import { distance, link } from 'arm/policy/vectors';

import { height, near } from './box';
import { measure } from './measure';
import { apart, askew, between } from './turns';
import type { Given } from './types';

const { margin } = NUMBERS.judge.progress;

/** How far `now` moved since `before`, or null with nothing before. */
const moved = (
  now: Given['reading']['pad'],
  before: Given['reading']['pad'] | null | undefined
) => {
  return before
    ? {
        distance: distance(now.at, before.at),
        turn: apart(now.quaternion, before.quaternion),
      }
    : null;
};

/**
 * Every number the judge holds against its bars (D275), the time and the
 * best distance carried on to this tick, with null where there is nothing to
 * weigh: the progress, how far the carried case is from where it was picked
 * up and from its spot against its height (D296), where the goal's case
 * stands against its spot and against a tick ago, how clear the pad is of
 * it, and the pad against its rest pose and against a tick ago.
 */
const weigh = ({ reading, goal, judged }: Given) => {
  const { pad, holding, goal: placed } = reading;
  const seconds = judged.seconds + NUMBERS.steps * NUMBERS.tick;
  const gripped =
    judged.picked === null && holding !== null && holding === goal.case;
  const picked = gripped && placed ? placed.at : judged.picked;
  const now = measure({ reading, goal, picked: picked !== null });
  const bettered =
    now !== null &&
    (judged.best === null || gripped || now <= judged.best - margin);
  const carried = holding !== null && placed ? placed : null;

  return {
    seconds,
    gripped,
    picked,
    now,
    best: bettered ? now : judged.best,
    since: bettered ? seconds : judged.since,
    settle: carried
      ? [picked, goal.spot?.at].map((point) => {
          return point ? distance(carried.at, point) - height(carried) : null;
        })
      : [null, null],
    spot:
      placed && goal.spot
        ? {
            distance: distance(placed.at, goal.spot.at),
            askew: askew(goal.spot, placed),
          }
        : null,
    resting: placed ? moved(placed, judged.last?.goal) : null,
    clear: placed ? near(pad.at, placed) : null,
    rest: {
      distance: distance(pad.at, NUMBERS.rest.at),
      normal: between(
        link(pad.quaternion, NUMBERS.tool.normal),
        NUMBERS.rest.normal
      ),
      across: between(
        link(pad.quaternion, NUMBERS.tool.across),
        NUMBERS.rest.across,
        true
      ),
    },
    still: moved(pad, judged.last?.pad),
  };
};

export { weigh };
