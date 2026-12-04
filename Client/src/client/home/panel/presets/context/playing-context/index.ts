import { useParams } from 'design/router';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

const usePlayingContext = ({ preset }: { preset: Preset }) => {
  const { id } = useParams();
  const { draft } = useFloorContext();

  return {
    playing: id === preset.id,
    origin: !id && draft.value?.origin === preset.id,
  };
};

export { usePlayingContext };
