import type { Station } from 'arm/station/state';

/** How much each kind of plan matters: one never takes the place of one that matters more. */
const RANK = { retry: 0, rest: 1, job: 2 };

/**
 * Starts working out a plan a few pauses a tick (D177), in place of one
 * that matters no more. `begin` gives its steps from the station as it
 * stands, or null when there's nothing to plan.
 */
const think = (
  station: Station,
  kind: NonNullable<Station['planning']>['kind'],
  begin: () => Generator<void, void> | null
) => {
  const was = station.planning;

  if (was && RANK[was.kind] > RANK[kind]) {
    return;
  }

  const steps = begin();

  if (!steps) {
    return;
  }

  // Refused cases put aside are tried again once the station is free.
  if (was?.kind === 'retry' && kind !== 'retry') {
    station.unsettled = true;
  }

  station.planning = { kind, begin, steps };
};

export { think };
