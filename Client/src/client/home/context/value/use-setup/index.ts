import { useNavigate, useParams } from 'design/router';

import type { consoles } from 'arm/hub';

import { type Preset, PRESETS } from 'arm/presets';

import { same } from './same';
import { useDraft } from './use-draft';
import { type Saved, useSaved } from './use-saved';
import { useSend } from './use-send';

const useSetup = (hub: consoles.Console) => {
  const { id, run: policy } = useParams();
  const navigate = useNavigate();
  const draft = useDraft();
  const saved = useSaved();
  const preset =
    PRESETS.find((one) => {
      return one.id === id;
    }) ??
    saved.presets.find((one) => {
      return one.id === id;
    });
  const send = useSend({ hub, preset, latest: draft.latest });

  return {
    saved,
    draft,
    policy,
    preset,
    restart: send.restart,
    edit: () => {
      if (!preset) {
        return;
      }

      draft.begin({ origin: preset.id, preset });
      send.hold();
    },
    save: ({ name }: Pick<Saved, 'name'>) => {
      const latest = draft.latest();

      if (!latest) {
        return;
      }

      const kept = {
        ...latest.preset,
        id: crypto.randomUUID(),
        name,
        origin: latest.origin,
      };

      saved.keep(kept);
      draft.drop();
      send.hold(kept.id);
    },
    matching: (setup: Preset) => {
      return [...PRESETS, ...saved.presets].find((one) => {
        return same(one, setup);
      });
    },
    // A draft back to a setup there is already ends: the address moves to that setup while the hub keeps its floor (D119).
    rejoin: (next: string) => {
      draft.drop();
      send.hold(next);
    },
    reset: () => {
      draft.drop();
      navigate(`../${draft.value?.origin ?? PRESETS[0].id}`);
    },
  };
};

export { useSetup };
