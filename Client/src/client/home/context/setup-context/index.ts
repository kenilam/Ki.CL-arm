import { useMemo } from 'react';

import { useNavigate, useParams } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';
import type { Box } from 'arm/protocol';

import { type Preset, PRESETS } from './presets';
import type * as stored from './stored';
import { useDraft } from './use-draft';
import { useSaved } from './use-saved';
import { useSend } from './use-send';

// The presets that come with the page, the visitor's own, their draft, and what plays, which the address names: `/:id` a preset, the bare root the draft. A change to a preset makes it the draft, which keeps the preset as its origin.
const useSetupContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const draft = useDraft();
  const saved = useSaved();
  const setup = useMemo<stored.Draft | null>(() => {
    if (!id) {
      return draft.value;
    }

    const matches = (one: Preset) => {
      return one.id === id;
    };
    const preset = PRESETS.find(matches) ?? saved.presets.find(matches);

    return preset ? { origin: id, preset } : null;
  }, [draft.value, id, saved.presets]);
  const send = useSend({ hub, id, setup, latest: draft.latest });

  return {
    presets: PRESETS,
    saved,
    draft,
    setup,
    restart: send.restart,
    // Makes a changed preset the draft, its origin kept, and moves to the draft's address without building the floor again.
    edit: () => {
      if (!id || !setup) {
        return;
      }

      draft.begin({ origin: id, preset: setup.preset });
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
      draft.drop();
      send.hold(preset.id);
      navigate(`../${preset.id}`);
    },
    // Plays the preset the draft came from again, and drops the draft.
    reset: () => {
      draft.drop();
      navigate(`../${setup?.origin ?? PRESETS[0].id}`);
    },
  };
};

export { useSetupContext };
