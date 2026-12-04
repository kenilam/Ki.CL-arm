import { useEffect, useRef } from 'react';

import { useParams } from 'design/router';

import type { useBoardContext } from './board-context';
import type { useObstaclesContext } from './obstacles-context';
import type { useSetupContext } from './setup-context';

// Notes the draft as it stands while it plays at the root.
const useNote = ({
  draft,
  obstacles,
  targets,
}: Pick<ReturnType<typeof useSetupContext>, 'draft'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'>) => {
  const { id } = useParams();
  const { note, value } = draft;
  const unreported = useRef(targets);

  useEffect(() => {
    // Before the hub's first board the pallets look empty, which would keep a floor with none.
    if (id || !value || targets === unreported.current) {
      return;
    }

    note({ ...value, preset: { ...value.preset, obstacles }, targets });
  }, [id, note, obstacles, targets, value]);
};

export { useNote };
