import { useEffect, useRef } from 'react';

import { useLocation, useNavigate, useParams } from 'design/router';

import type { Target, consoles } from 'arm/hub';

import { floor, type Preset, PRESETS, randomSet } from 'arm/presets';

const useSend = ({
  hub,
  preset,
  latest,
}: {
  hub: consoles.Console;
  preset: Preset | undefined;
  latest: () => { preset: Preset; targets?: Target[] } | null;
}) => {
  const { id = '', run: policy = null } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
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
      ? preset && floor({ preset, pick: randomSet(Math.random) })
      : kept &&
        floor({
          preset: kept.preset,
          targets: kept.targets,
          pick: randomSet(Math.random),
        });

    // Nothing was sent, so arriving back at the root works out again what it plays.
    if (!built) {
      sent.current = null;
      navigate(id ? '..' : PRESETS[0].id, { replace: true });

      return;
    }

    sent.current = id;
    hub.send({ type: 'floor', floor: { ...built, policy } });
  }, [hub, id, latest, navigate, policy, preset]);

  return {
    // An edit, a save or a rejoin moves the address while the hub keeps its floor, so the log's search stays (D148).
    hold: (next = '') => {
      sent.current = next;
      navigate({ pathname: next ? `../${next}` : '..', search });
    },
    restart: () => {
      return preset
        ? hub.send({
            type: 'floor',
            floor: {
              ...floor({ preset, pick: randomSet(Math.random) }),
              policy,
            },
          })
        : null;
    },
  };
};

export { useSend };
