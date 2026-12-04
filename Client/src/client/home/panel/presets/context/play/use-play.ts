import { useTranslation } from 'design/hooks';
import { useNavigate } from 'design/router';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePlaying } from 'arm/client/home/panel/presets/context/use-playing';

import { useStarted } from './use-started';

const usePlay = ({ id }: Pick<Preset, 'id'>) => {
  const { t } = useTranslation('arm');
  const navigate = useNavigate();
  const { restart } = useFloorContext();
  const { playing } = usePlaying({ id });

  return {
    label: t('preset', { context: playing ? 'restart' : 'play' }),
    playing,
    started: useStarted(),
    play: () => {
      return playing ? restart() : navigate(`../${id}`);
    },
  };
};

export { usePlay };
