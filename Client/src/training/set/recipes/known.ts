import * as edits from 'arm/edits';
import { HOME } from 'arm/model/kinematics';
import * as pile from 'arm/pile';

import type { Recipe } from './types';

const known = ({ stations, belts, pallets, obstacles }: Recipe) => {
  return edits.known({
    cells: stations,
    lines: belts,
    targets: pallets.map((pallet) => {
      return {
        ...pile.pallet(pallet),
        claimed: null,
        leaving: false,
        version: 0,
      };
    }),
    obstacles,
    arms: new Map(
      stations.map(({ arm }) => {
        return [arm, { cases: [], outbound: [], joints: HOME }];
      })
    ),
  });
};

export { known };
