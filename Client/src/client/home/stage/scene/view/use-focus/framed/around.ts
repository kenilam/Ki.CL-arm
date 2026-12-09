import { childCentre } from 'arm/grid';
import { centre, index } from 'arm/grid/hex';

import type { useHomeContext } from 'arm/client/home/context';

import { members } from 'arm/client/home/stage/scene/members';

import { beltBehind } from './belt-behind';

type Floor = Pick<
  ReturnType<typeof useHomeContext>,
  'lines' | 'stations' | 'structure' | 'targets'
>;

// What's framed for a selection, or for what a move took with its whole unit (D167), and which way the view looks along, if any. An arm, or a pallet framed as its arm, is seen with its belt behind it; a pallet whose arm works no belt is kept in front of the arm (D127, D129). Anything else is framed with what's outlined with it.
const around = ({
  moving,
  selected,
  ...floor
}: Floor & { moving: boolean; selected: string }) => {
  const chosen = floor.targets.find(({ id }) => {
    return id === selected;
  });
  const cell =
    chosen?.at.parent ??
    floor.stations.find(({ arm }) => {
      return arm === selected;
    })?.hex;
  const arm = chosen
    ? floor.stations.find(({ hex }) => {
        return index(hex) === index(chosen.at.parent);
      })?.arm
    : undefined;
  const fallback =
    chosen && cell ? { from: childCentre(chosen.at), to: centre(cell) } : null;

  return {
    looking: (cell ? beltBehind(floor, cell) : null) ?? fallback,
    ids: members({ ...floor, id: arm ?? selected, moving }),
  };
};

export { around };
