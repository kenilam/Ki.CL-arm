import { useMemo } from 'react';

import { useNavigate, useParams } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';
import type { Box } from 'arm/protocol';

import { type Preset, PRESETS } from './presets';
import type * as stored from './stored';
import { useDraft } from './use-draft';
import { useSaved } from './use-saved';
import { useSend } from './use-send';

// What plays is in the address: `/:id` a preset, the bare root the visitor's draft, or the first preset when there's none. A change to a preset makes it the draft, which keeps the preset as its origin.
const useSetupContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { draft, stale, note, latest, begin, drop } = useDraft();
  const saved = useSaved();
  const presets = useMemo<Preset[]>(() => {
    return [...PRESETS, ...saved.saved];
  }, [saved.saved]);
  const setup = useMemo<stored.Draft | null>(() => {
    const preset = presets.find((one) => {
      return one.id === id;
    });

    return id ? (preset ? { origin: id, preset } : null) : draft;
  }, [draft, id, presets]);
  const send = useSend({ hub, id, setup, latest });
  return {
    setup,
    presets,
    drafting: !id,
    drafted: draft?.origin ?? null,
    stale: stale || saved.stale,
    note,
    restart: send.restart,
    discard: saved.discard,
    // Makes a changed preset the draft, its origin kept, and moves to the draft's address without building the floor again.
    edit: () => {
      if (!id || !setup) {
        return;
      }

      begin({ origin: id, preset: setup.preset });
      send.hold();
      navigate('..');
    },
    // Keeps the floor as it stands as the visitor's own preset, and moves to it without building the floor again.
    save: ({ name, obstacles }: { name: string; obstacles: Box[] }) => {
      if (!setup) {
        return;
      }

      const preset = {
        ...setup.preset,
        id: crypto.randomUUID(),
        name,
        obstacles,
      };

      saved.keep(preset);
      drop();
      send.hold(preset.id);
      navigate(`../${preset.id}`);
    },
    // Plays the preset the draft came from again, and drops the draft.
    reset: () => {
      drop();
      navigate(`../${setup?.origin ?? PRESETS[0].id}`);
    },
  };
};

export { useSetupContext };
