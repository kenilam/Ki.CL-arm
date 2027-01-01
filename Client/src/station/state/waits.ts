import { TRIES } from 'arm/station/constants';

import type { Station } from './station';

/** The cell as far as a case the policy keeps failing on waits for it to change: what stands in it, its slots and belts, and who walks there (D368). */
const cell = ({ catalogue, layout, walkers }: Station) => {
  return JSON.stringify([
    catalogue,
    layout,
    walkers.map(({ id }) => {
      return id;
    }),
  ]);
};

/** Whether the policy failed on `target` `TRIES` times in a row and the cell is still as it was, so trying again would likely end the same (D368). */
const waits = (station: Station, target: string) => {
  const failed = station.failures.get(target);

  return !!failed && failed.count >= TRIES && failed.cell === cell(station);
};

export { cell, waits };
