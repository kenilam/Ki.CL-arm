import { useParams } from 'design/router';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

const usePlaying = ({ id }: Pick<Preset, 'id'>) => {
  const { id: address } = useParams();
  const { draft } = useFloorContext();

  return {
    playing: address === id,
    origin: !address && draft.value?.origin === id,
  };
};

export { usePlaying };
