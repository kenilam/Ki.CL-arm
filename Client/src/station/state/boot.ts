import type { Station } from './station';

/** A station as it starts, before it's put on its arm's link. */
const boot = ({
  id,
  hex,
  layout,
}: Pick<Station, 'id' | 'hex' | 'layout'>): Omit<
  Station,
  'link' | 'unlisten' | 'scratch' | 'trial'
> => {
  return {
    id,
    hex,
    layout,
    claims: new Map(),
    stuck: new Set(),
    staged: false,
    idled: false,
    telemetry: null,
    solids: { obstacles: [], pallets: [], belts: [] },
    told: '',
    others: [],
    room: 0,
    steady: '',
    cases: {},
    catalogue: [],
    sensed: new Set(),
    riders: new Map(),
    landing: new Map(),
    said: new Map(),
    loose: new Map(),
    noted: new Set(),
    moving: new Set(),
    queue: [],
    aside: new Map(),
    buffered: [],
    outbound: [],
    taken: new Set(),
    job: null,
    holding: null,
    touching: false,
    halted: false,
    struck: [],
    playing: true,
    paused: false,
    leaving: false,
    parked: new Map(),
    waiting: new Set(),
    stalled: 0,
    revision: 0,
    homing: false,
    dirty: false,
    resend: false,
    resendAt: 0,
    events: [],
    clock: 0,
    moved: 0,
    unsettled: false,
    planning: null,
  };
};

export { boot };
