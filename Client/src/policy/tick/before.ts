import type { Goal } from 'arm/policy/goal';
import { judge } from 'arm/policy/judge';
import { observe, rays } from 'arm/policy/observation';
import type { Reading } from 'arm/policy/reading';

import * as given from './given';
import { lift } from './lift';
import type { Carried } from './types';

const before = ({
  reading,
  goal,
  carried,
}: {
  reading: Reading;
  goal: Goal;
  carried: Carried;
}) => {
  const { verdict, reason, judged } = judge(
    given.judge({ reading, goal, carried })
  );
  const next = {
    ...carried,
    judged,
    slow: lift({ pad: reading.pad.at, slow: carried.slow }),
  };

  return {
    verdict,
    reason,
    observation: [
      ...observe(given.observation({ reading, goal, carried: next })),
      ...rays(reading),
    ],
    carried: next,
  };
};

export { before };
