import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

const usePreset = ({ id }: Pick<Preset, 'id'>) => {
  const { presets, saved } = useFloorContext();
  const matches = (one: Preset) => {
    return one.id === id;
  };

  return presets.find(matches) ?? saved.presets.find(matches);
};

export { usePreset };
