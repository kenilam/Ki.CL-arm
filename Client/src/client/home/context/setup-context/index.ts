import { useNavigate, useParams } from 'design/router';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

import { PRESETS, type Saved } from './presets';
import { useDraft } from './use-draft';
import { useSaved } from './use-saved';
import { useSend } from './use-send';

const useSetupContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const { id } = useParams();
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
  const send = useSend({ hub, preset, draft });

  return {
    presets: PRESETS,
    saved,
    draft,
    preset,
    restart: send.restart,
    edit: () => {
      if (!preset) {
        return;
      }

      draft.begin({ origin: preset.id, preset });
      send.hold();
      navigate('..');
    },
    save: ({ name, obstacles }: Pick<Saved, 'name' | 'obstacles'>) => {
      if (!draft.value) {
        return;
      }

      const kept = {
        ...draft.value.preset,
        id: crypto.randomUUID(),
        name,
        obstacles,
      };

      saved.keep(kept);
      draft.drop();
      send.hold(kept.id);
      navigate(`../${kept.id}`);
    },
    reset: () => {
      draft.drop();
      navigate(`../${draft.value?.origin ?? PRESETS[0].id}`);
    },
  };
};

export { useSetupContext };
