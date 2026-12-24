import * as world from 'arm/controller/world';
import * as physics from 'arm/physics';
import { after, before } from 'arm/policy';

import { act } from './act';
import { begin } from './begin';
import { carry } from './carry';
import { moves } from './moves';
import { numbers } from './numbers';
import type { Lesson, Start } from './types';

/** The rules arm finishing the set-down in `cell`, a step every 32 ms until the judge ends the job (D441). */
const lesson = (start: Start): Lesson => {
  const { goal, moving: records } = start.cell;
  const arm = begin(start);
  const steps: Lesson['steps'] = [];
  const read = () => {
    return world.read({
      world: arm.world,
      vacuum: arm.drive.joints.grip,
      goal: goal.case,
    });
  };
  const first = read();
  let carried = carry({ ...start, first });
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

    const moved = records[steps.length];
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
