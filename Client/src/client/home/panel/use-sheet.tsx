import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useFloorContext } from 'arm/client/home/context';

import { PANEL } from './constants';
import { Obstacles } from './obstacles';
import { Presets } from './presets';
import { Switch } from './switch';
import { Unsaved } from './unsaved';

const CONTENTS = {
  preset: <Presets />,
  manual: null,
  obstacles: <Obstacles />,
};

// What the panel is in either version: its name, its tabs, the open tab's contents and, once the floor has changed, a footer to save or reset it; manual is empty for now.
const useSheet = () => {
  const { t } = useTranslation('arm');
  const { drafting, panelRef, tab } = useFloorContext();

  return {
    'aria-label': t('setup'),
    children: CONTENTS[tab],
    className: `${CLASS_NAME}__panel`,
    footer: drafting ? <Unsaved /> : null,
    header: <Switch />,
    id: PANEL,
    ref: panelRef,
  };
};

export { useSheet };
