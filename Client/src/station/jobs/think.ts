import type { Station } from 'arm/station/state';

/** How much each kind of plan matters: one never takes the place of one that matters more. */
const RANK = { retry: 0, rest: 1, job: 2 };

/** The kind of plan each step starts. */
const KIND = {
  next: 'job',
  replan: 'job',
  stuck: 'job',
  retry: 'retry',
  rethink: 'rest',
} as const;

type Planning = NonNullable<Station['planning']>;

/**
 * Starts working out a plan a few pauses a tick (D177), in place of one
 * that matters no more. `begin` gives its steps from the station as it
 * stands, or null when there's nothing to plan; `by` is the step that
 * starts it.
 */
const think = ({
  station,
  by,
  begin,
}: Pick<Planning, 'by' | 'begin'> & { station: Station }) => {
  const was = station.planning;
  const kind = KIND[by];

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

  station.planning = { kind, by, begin, steps };
};

export { think };
