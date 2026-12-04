import { useEffect, useRef } from 'react';

import { useNavigate, useParams } from 'design/router';

import type { consoles } from 'arm/hub';

import { floor, type Preset, PRESETS } from './presets';

type Played = { preset: Preset; targets?: Parameters<typeof floor>[1] };

const useSend = ({
  hub,
  preset,
  draft,
}: {
  hub: consoles.Console;
  preset: Preset | undefined;
  draft: { latest: () => Played | null };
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
      : kept && floor(kept.preset, kept.targets);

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
