import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

// Whether the preset plays, and whether the playing draft came from it.
const usePlaying = ({ id }: Pick<Preset, 'id'>) => {
  const { drafting, setup } = useFloorContext();
  const from = setup?.origin === id;

  return { playing: !drafting && from, origin: drafting && from };
};

export { usePlaying };
