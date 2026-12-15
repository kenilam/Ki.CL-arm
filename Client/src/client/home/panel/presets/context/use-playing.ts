import { useParams } from 'design/router';

import type { Preset } from 'arm/presets';

import { useHomeContext } from 'arm/client/home/context';

const usePlaying = ({ id: preset }: Pick<Preset, 'id'>) => {
  const { id } = useParams();
  const { draft } = useHomeContext();

  return {
    playing: id === preset,
    origin: draft.value?.origin === preset,
  };
};

export { usePlaying };
