import { useEffect, useRef } from 'react';

import { useNavigate } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

import { floor, PRESETS } from './presets';
import type * as stored from './stored';

// Builds what plays on the hub whenever the address names something else: a preset as it comes, the draft as it last stood. With nothing to play, moves to the root, or from the root to the first preset.
const useSend = ({
  hub,
  id,
  setup,
  latest,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'> & {
  id: string | undefined;
  setup: stored.Draft | null;
  latest: () => stored.Draft | null;
}) => {
  const navigate = useNavigate();
  // The address whose floor is on the hub, and the one the hub's floor is about to be known by while the address moves there.
  const on = useRef<{ key: string | null; next: string | null }>({
    key: null,
    next: null,
  });

  // The worker starts again with the page, empty, so what it was sent no longer counts.
  useEffect(() => {
    return () => {
      on.current = { key: null, next: null };
    };
  }, []);

  useEffect(() => {
    const key = id ?? '';

    if (key === on.current.next) {
      on.current = { key, next: null };

      return;
    }

    if (key === on.current.key) {
      return;
    }

    if (!setup) {
      navigate(id ? '..' : PRESETS[0].id, { replace: true });

      return;
    }

    const playing = id ? setup : (latest() ?? setup);

    on.current = { key, next: null };
    hub.send({ type: 'floor', floor: floor(playing.preset, playing.cases) });
  }, [hub, id, latest, navigate, setup]);

  return {
    // Takes the floor on the hub as what `id` names (the draft when none), so moving there doesn't build it again.
    hold: (id?: string) => {
      on.current = { ...on.current, next: id ?? '' };
    },
    restart: () => {
      return setup
        ? hub.send({ type: 'floor', floor: floor(setup.preset, setup.cases) })
        : null;
    },
  };
};

export { useSend };
