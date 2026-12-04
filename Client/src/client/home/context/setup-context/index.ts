import { useEffect, useMemo, useRef, useState } from 'react';

import { useNavigate, useParams } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

import * as drafts from './draft';
import { floor, PRESETS } from './presets';

// Where the floor on the hub came from, so the draft a change just made isn't sent again.
const DRAFT = 'draft';

// What plays is in the address: `/:id` a preset, the bare root the visitor's draft, or the first preset when there's none. A change to a preset makes it the draft, which keeps the preset as its origin.
const useSetupContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stale] = useState(() => {
    return drafts.read().stale;
  });
  const setup = useMemo<drafts.Draft | null>(() => {
    const preset = PRESETS.find((one) => {
      return one.id === id;
    });

    return id ? (preset ? { origin: id, preset } : null) : drafts.read().draft;
  }, [id]);
  const sent = useRef<string | null>(null);

  // The worker starts again with the page, empty, so what it was sent no longer counts.
  useEffect(() => {
    return () => {
      sent.current = null;
    };
  }, []);

  useEffect(() => {
    const key = id ?? DRAFT;

    if (!setup) {
      navigate(id ? '..' : PRESETS[0].id, { replace: true });

      return;
    }

    if (sent.current === key) {
      return;
    }

    sent.current = key;
    hub.send({ type: 'floor', floor: floor(setup.preset, setup.cases) });
  }, [hub, id, navigate, setup]);

  return {
    setup,
    drafting: !id,
    stale,
    // Makes a changed preset the draft, its origin kept, and moves to the draft's address without building the floor again.
    edit: () => {
      if (!id || !setup) {
        return;
      }

      drafts.write({ origin: id, preset: setup.preset });
      sent.current = DRAFT;
      navigate('..');
    },
  };
};

export { useSetupContext };
