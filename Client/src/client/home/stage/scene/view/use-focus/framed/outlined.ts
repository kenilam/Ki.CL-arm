import * as hex from 'arm/grid/hex';

import * as cell from 'arm/client/home/stage/scene/corners';
import { members } from 'arm/client/home/stage/scene/members';
import { corners } from 'arm/client/home/stage/scene/view/boxes';

import { type Floor, frame } from './frame';

// The corners of what a move took, as it was outlined while dragged: a pallet alone, an arm or a belt with its whole unit, each arm by its hex's own corners rather than the box round them (D167).
const outlined = ({ id, ...floor }: Floor & { id: string }) => {
  return members({ ...floor, id, moving: true }).flatMap((one) => {
    const found = floor.stations.find(({ arm }) => {
      return arm === one;
    });

    if (found) {
      return cell
        .corners({ at: hex.centre(found.hex), radius: hex.RADIUS })
        .map(([x, y, z]) => {
          return { x, y, z };
        });
    }

    const box = frame(floor, one);

    return box ? corners(box) : [];
  });
};

export { outlined };
