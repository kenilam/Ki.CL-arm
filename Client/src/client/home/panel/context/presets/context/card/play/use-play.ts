import { useTranslation } from 'design/hooks';
import { useNavigate } from 'design/router';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

import { useStarted } from './use-started';

const usePlay = () => {
  const { t } = useTranslation('arm');
  const navigate = useNavigate();
  const { playing, preset, restart } = usePresetContext();

  return {
    label: t('preset', { context: playing ? 'restart' : 'play' }),
    playing,
    started: useStarted(),
    play: () => {
      return playing ? restart() : navigate(`../${preset.id}`);
    },
  };
};

export { usePlay };
