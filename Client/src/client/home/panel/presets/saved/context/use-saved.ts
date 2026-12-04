import { useFloorContext } from 'arm/client/home/context';
import type { Saved } from 'arm/client/home/context/setup-context/presets';

const useSaved = ({ id }: Pick<Saved, 'id'>) => {
  const { saved } = useFloorContext();

  return saved.presets.find((one) => {
    return one.id === id;
  });
};

export { useSaved };
