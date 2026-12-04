import { useParams } from 'design/router';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

// Whether the preset plays, and whether the playing draft came from it.
const usePlaying = ({ id }: Pick<Preset, 'id'>) => {
  const { id: address } = useParams();
  const { setup } = useFloorContext();
  const from = setup?.origin === id;

  return { playing: !!address && from, origin: !address && from };
};

export { usePlaying };
