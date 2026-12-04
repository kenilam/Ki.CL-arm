import { useParams } from 'design/router';

import { useHomeContext, type Preset } from 'arm/client/home/context';

const usePlayingContext = ({ id: preset }: Pick<Preset, 'id'>) => {
  const { id } = useParams();
  const { draft } = useHomeContext();

  return {
    playing: id === preset,
    origin: !id && draft.value?.origin === preset,
  };
};

export { usePlayingContext };
