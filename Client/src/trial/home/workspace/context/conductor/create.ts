import type { Conductor, State } from './state';

const create = ({
  world,
  planners,
  resting,
}: Pick<Conductor, 'planners' | 'resting'> & Pick<State, 'world'>) => {
  const conductor: Conductor = {
    state: {
      world,
      obstacles: world.obstacles,
      targets: [],
      job: null,
      holding: null,
      riders: new Map(),
      clearing: new Set(),
      parked: new Map(),
    },
    planners,
    resting,
    outbox: [],
    count: 0,
    leg: null,
    touching: false,
    halted: false,
    changed: false,
    asked: false,
    unsettled: false,
    waiting: new Set(),
    stalled: 0,
    pending: { next: null, replan: null, rest: null },
  };

  return conductor;
};

export { create };
