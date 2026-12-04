import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type {
  Preset,
  Shipped,
} from 'arm/client/home/context/setup-context/presets';

// A preset, its name (the words' for one that comes with the page, the visitor's own otherwise), whether it plays, and whether the playing draft came from it.
const usePreset = ({ id }: Pick<Preset, 'id'>) => {
  const { t } = useTranslation('arm');
  const { drafting, presets, setup } = useFloorContext();
  const preset = presets.find((one) => {
    return one.id === id;
  });

  return {
    preset,
    name: preset?.name ?? t('preset', { context: id as Shipped }),
    playing: !drafting && setup?.origin === id,
    origin: drafting && setup?.origin === id,
  };
};

export { usePreset };
