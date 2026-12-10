import type { Station } from './station';

/**
 * What the station tells the hub with each tick's answer: its picture of
 * the cell as it stands, as it keeps it. The hub's questions about a station
 * are read from it with the station's own rules.
 */
type Picture = Pick<
  Station,
  | 'id'
  | 'hex'
  | 'layout'
  | 'cases'
  | 'holding'
  | 'landing'
  | 'telemetry'
  | 'riders'
  | 'queue'
  | 'job'
  | 'parked'
  | 'claims'
  | 'outbound'
  | 'taken'
  | 'halted'
>;

const picture = ({
  id,
  hex,
  layout,
  cases,
  holding,
  landing,
  telemetry,
  riders,
  queue,
  job,
  parked,
  claims,
  outbound,
  taken,
  halted,
}: Picture): Picture => {
  return {
    id,
    hex,
    layout,
    cases,
    holding,
    landing,
    telemetry,
    riders,
    queue,
    job,
    parked,
    claims,
    outbound,
    taken,
    halted,
  };
};

export { picture };
export type { Picture };
