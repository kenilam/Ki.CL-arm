import { useEffect, useRef } from 'react';

import { useParams } from 'design/router';

import { wanted } from 'arm/client/home/context/value/wanted';

import type { useBoard } from './use-board';
import type { useEdits } from './use-edits';
import type { useLayout } from './use-layout';
import type { useObstacles } from './use-obstacles';
import type { useSetup } from './use-setup';

// The draft is the floor as it's meant to be: what's leaving isn't kept, and each pallet is kept with its progress and the count it was set to, for saving. Once the edits have settled, a draft that is a setup there already gives way to it (D119).
const useNote = ({
  draft: { note, value },
  matching,
  obstacles,
  rejoin,
  settled,
  structure,
  targets,
  unanswered,
}: Pick<ReturnType<typeof useSetup>, 'draft' | 'matching' | 'rejoin'> &
  Pick<ReturnType<typeof useEdits>, 'settled'> &
  Pick<ReturnType<typeof useObstacles>, 'obstacles' | 'unanswered'> &
  Pick<ReturnType<typeof useLayout>, 'structure'> &
  Pick<ReturnType<typeof useBoard>, 'targets'>) => {
  const { id } = useParams();
  const unreported = useRef({ structure, targets });

  useEffect(() => {
    // Before the hub's first board and layouts the floor looks empty, which would keep a floor with nothing on it; while an edit or an obstacle list is out, the floor is still the one before it.
    if (
      id ||
      !value ||
      !settled ||
      unanswered ||
      targets === unreported.current.targets ||
      structure === unreported.current.structure
    ) {
      return;
    }

    const { cells, lines } = wanted(structure);
    const staying = targets.filter(({ leaving }) => {
      return !leaving;
    });
    const preset = {
      ...value.preset,
      stations: cells,
      belts: lines,
      pallets: staying.map(({ at, count, seed, to }) => {
        return { at, to, count, seed };
      }),
      obstacles,
    };
    const found = matching(preset);

    if (found) {
      rejoin(found.id);

      return;
    }

    note({ ...value, preset, targets: staying });
  }, [
    id,
    matching,
    note,
    obstacles,
    rejoin,
    settled,
    structure,
    targets,
    unanswered,
    value,
  ]);
};

export { useNote };
