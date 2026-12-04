import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type {
  Preset,
  Shipped,
} from 'arm/client/home/context/setup-context/presets';

// A preset, its name (the words' for one that comes with the page, the visitor's own otherwise), whether it plays, and whether the draft came from it.
const usePreset = ({ id }: Pick<Preset, 'id'>) => {
  const { t } = useTranslation('arm');
  const { drafted, drafting, presets, setup } = useFloorContext();
  const preset = presets.find((one) => {
    return one.id === id;
  });

  return {
    preset,
    name: preset?.name ?? t('preset', { context: id as Shipped }),
    playing: !drafting && setup?.origin === id,
    drafted: !drafting && drafted === id,
  };
};

export { usePreset };
