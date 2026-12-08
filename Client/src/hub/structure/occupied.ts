import { index } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import * as targets from 'arm/hub/targets';

import type { carried } from './carried';
import type { Landed } from './landing';

// Whether a slot the unit takes is held by something else or lies under a belt where it lands.
const occupied = (
  hub: Hub,
  {
    laid,
    places,
  }: Pick<Landed, 'laid'> & Pick<ReturnType<typeof carried>, 'places'>
) => {
  return places.some((at) => {
    return (
      targets.taken(hub, at, '') ||
      laid.layouts.get(index(at.parent))!.belts.some((belt) => {
        return layout.under(belt, at.slot);
      })
    );
  });
};

export { occupied };
