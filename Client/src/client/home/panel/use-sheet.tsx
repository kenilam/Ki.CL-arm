import { useTranslation } from 'design/hooks';
import { useParams } from 'design/router';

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

// What the panel is in either version: its name, its tabs, the open tab's contents and, while the draft plays at the root, a footer to save or reset it; manual is empty for now.
const useSheet = () => {
  const { t } = useTranslation('arm');
  const { id } = useParams();
  const { panelRef, tab } = useFloorContext();

  return {
    'aria-label': t('setup'),
    children: CONTENTS[tab],
    className: `${CLASS_NAME}__panel`,
    footer: id ? null : <Unsaved />,
    header: <Switch />,
    id: PANEL,
    ref: panelRef,
  };
};

export { useSheet };
