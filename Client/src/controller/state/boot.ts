import { HOME, bearing, forward } from 'arm/model/kinematics';
import { rest } from 'arm/controller/servo';
import * as world from 'arm/controller/world';
import * as physics from 'arm/physics';

import type { Arm } from './types';

/** What stands round an arm before it's told. */
const NOTHING = { obstacles: [], pallets: [], belts: [], cases: [] };

const boot = (id: string, network: Arm['network'] = null): Arm => {
  const built = physics.build({ solids: NOTHING, from: null });

  physics.place({ world: built, joints: HOME });

  return {
    id,
    state: 'idle',
    cause: 'command',
    drive: rest(HOME),
    goal: HOME,
    setpoint: { at: forward(HOME), facing: bearing(HOME) },
    plan: null,
    pending: null,
    revision: 0,
    step: 0,
    segment: null,
    following: null,
    swept: 0,
    waited: 0,
    stalled: 0,
    parting: new Set(),
    stopping: null,
    holding: null,
    handled: null,
    opened: new Set(),
    world: built,
    others: [],
    room: 0,
    walking: [],
    yielding: null,
    said: new Map(),
    sight: world.look(built),
    scanned: 0,
    clock: 0,
    reports: [],
    network,
  };
};

export { boot };
