import type { Capacity } from 'arm/hub/board';

import type { Station } from './station';

const boot = ({
  id,
  hex,
  layout,
  link,
  capacity,
}: Pick<Station, 'id' | 'hex' | 'layout' | 'link'> & {
  capacity: Capacity;
}): Station => {
  return {
    id,
    hex,
    layout,
    link,
    unlisten: () => {},
    dialling: null,
    claims: new Map(),
    pickups: [],
    limit: capacity,
    stuck: new Set(),
    staged: false,
    idled: false,
    telemetry: null,
    cases: {},
    catalogue: [],
    sensed: new Set(),
    strayed: new Set(),
    riders: new Map(),
    moving: new Set(),
    queue: [],
    outbound: [],
    taken: new Set(),
    job: null,
    holding: null,
    touching: false,
    halted: false,
    struck: [],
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
  };
};

export { boot };
