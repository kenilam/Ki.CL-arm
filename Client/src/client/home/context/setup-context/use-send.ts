import { useEffect, useRef } from 'react';

import { useNavigate, useParams } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

import { floor, type Preset, PRESETS } from './presets';
import type { useDraft } from './use-draft';

const useSend = ({
  hub,
  preset,
  draft,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'> & {
  preset: Preset | undefined;
  draft: ReturnType<typeof useDraft>;
}) => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { latest } = draft;
  const sent = useRef<string | null>(null);

  // The worker starts again with the page, empty, so it needs the floor again.
  useEffect(() => {
    return () => {
      sent.current = null;
    };
  }, []);

  useEffect(() => {
    if (sent.current === id) {
      return;
    }

    const kept = latest();
    const built = id
      ? preset && floor(preset)
      : kept && floor(kept.preset, kept.pallets);

    if (!built) {
      navigate(id ? '..' : PRESETS[0].id, { replace: true });

      return;
    }

    sent.current = id;
    hub.send({ type: 'floor', floor: built });
  }, [hub, id, latest, navigate, preset]);

  return {
    // An edit or a save moves the address while the hub keeps its floor.
    hold: (next = '') => {
      sent.current = next;
    },
    restart: () => {
      return preset ? hub.send({ type: 'floor', floor: floor(preset) }) : null;
    },
  };
};

export { useSend };
