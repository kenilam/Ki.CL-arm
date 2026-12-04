import { useEffect, useRef } from 'react';

import { useParams } from 'design/router';

import type { useBoardContext } from 'arm/client/home/context/board-context';
import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { useSetupContext } from 'arm/client/home/context/setup-context';

const useDraftContext = ({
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

    note({
      ...value,
      preset: { ...value.preset, obstacles },
      pallets: targets,
    });
  }, [id, note, obstacles, targets, value]);
};

export { useDraftContext };
