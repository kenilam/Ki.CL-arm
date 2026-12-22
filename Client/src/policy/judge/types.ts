import type { Placement, Point, Quaternion } from 'arm/protocol';
import type { Goal } from 'arm/policy/goal';
import type { Reading } from 'arm/policy/reading';

/** What the judge carries from tick to tick (D275): the seconds since the goal was given, the best distance so far and when it was set, where the case stood when the pad first gripped it, and the pad and the goal's case a tick ago. */
type Judged = {
  seconds: number;
  best: number | null;
  since: number;
  picked: Point | null;
  last: {
    pad: { at: Point; quaternion: Quaternion };
    goal: Placement | null;
  } | null;
};

/** What the judge reads: the parts of the record it needs, the sensors by what they saw, the goal, the valve and what suction did this tick (D274), and what it carried. */
type Given = {
  reading: Pick<Reading, 'pad' | 'holding' | 'goal' | 'contacts'> & {
    sensors: Pick<Reading['sensors'][number], 'seen'>[];
  };
  goal: Goal;
  open: boolean;
  event: 'take' | 'missed' | 'release' | null;
  judged: Judged;
};

/** Why a job failed (D250, D275): a touch it shouldn't make, something its sensors saw that wasn't known, a pick with nothing pressed, a case let go with nothing under it (D393), no progress, or too long. */
type Reason = 'touch' | 'seen' | 'missed' | 'dropped' | 'stalled' | 'late';

export type { Given, Judged, Reason };
