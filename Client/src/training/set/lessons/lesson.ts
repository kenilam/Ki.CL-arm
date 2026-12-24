import * as world from 'arm/controller/world';
import * as physics from 'arm/physics';
import { after, before, begin as carry } from 'arm/policy';
import type { Cell } from 'arm/training/set/cells';

import { act } from './act';
import { begin } from './begin';
import { moves } from './moves';
import { numbers } from './numbers';
import type { Lesson } from './types';

/** The rules arm setting down the case it holds in `cell`, a step every 32 ms until the judge ends the job (D441). */
const lesson = ({ goal, moving, picked, ...cell }: Cell): Lesson => {
  const arm = begin({ goal, moving, picked, ...cell });
  const steps: Lesson['steps'] = [];
  const read = () => {
    return world.read({
      world: arm.world,
      vacuum: arm.drive.joints.grip,
      goal: goal.case,
    });
  };
  const first = read();
  const fresh = carry(first);
  let carried = { ...fresh, judged: { ...fresh.judged, picked } };
  let cut = false;

  arm.plan = {
    arm: arm.id,
    revision: 1,
    holding: arm.holding,
    known: goal.known,
    instructions: moves({ reading: first, goal }),
  };

  for (;;) {
    const reading = read();
    const seen = before({ reading, goal, carried });
    const { verdict, reason, observation } = seen;

    if (verdict) {
      physics.free(arm.world);

      return { verdict, reason, cut, steps };
    }

    const moved = moving[steps.length];
    const from = arm.drive;

    if (moved) {
      physics.show({ world: arm.world, cases: moved.others });
      physics.walk({ world: arm.world, walkers: moved.walkers });
    }

    const released = act(arm);
    const given = numbers({
      from,
      to: arm.drive,
      change: seen.carried.change,
      released,
    });
    const acted = after({ reading, numbers: given, carried: seen.carried });

    cut ||= acted.cut;
    carried = acted.carried;
    steps.push({ observation, numbers: given });
  }
};

export { lesson };
