import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useFloorContext } from 'arm/client/home/context';

import { PANEL } from './constants';
import { Obstacles } from './obstacles';
import { Switch } from './switch';

const CONTENTS = { preset: null, manual: null, obstacles: <Obstacles /> };

// What the panel is in either version: its name, its tabs and the open tab's contents; preset and manual are empty for now.
const useSheet = () => {
  const { t } = useTranslation('arm');
  const { panelRef, tab } = useFloorContext();

  return {
    'aria-label': t('setup'),
    children: CONTENTS[tab],
    className: `${CLASS_NAME}__panel`,
    header: <Switch />,
    id: PANEL,
    ref: panelRef,
  };
};

export { useSheet };
