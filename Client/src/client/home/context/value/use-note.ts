import { useEffect, useRef } from 'react';

import { useParams } from 'design/router';

import { wanted } from 'arm/client/home/context/value/wanted';

import type { useBoardContext } from './board-context';
import type { useLayoutContext } from './layout-context';
import type { useObstaclesContext } from './obstacles-context';
import type { useSetupContext } from './setup-context';

// The draft is the floor as it's meant to be: what's leaving isn't kept, and each pallet is kept with its progress and as a recipe, for saving.
const useNote = ({
  draft,
  obstacles,
  structure,
  targets,
}: Pick<ReturnType<typeof useSetupContext>, 'draft'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useLayoutContext>, 'structure'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'>) => {
  const { id } = useParams();
  const { note, value } = draft;
  const unreported = useRef({ structure, targets });

  useEffect(() => {
    // Before the hub's first board and layouts the floor looks empty, which would keep a floor with nothing on it.
    if (
      id ||
      !value ||
      targets === unreported.current.targets ||
      structure === unreported.current.structure
    ) {
      return;
    }

    const { cells, lines } = wanted(structure);
    const staying = targets.filter(({ leaving }) => {
      return !leaving;
    });

    note({
      ...value,
      preset: {
        ...value.preset,
        stations: cells,
        belts: lines,
        pallets: staying.map(({ at, cases, to }) => {
          return { at, to, count: cases.length };
        }),
        obstacles,
      },
      targets: staying,
    });
  }, [id, note, obstacles, structure, targets, value]);
};

export { useNote };
