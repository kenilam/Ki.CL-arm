import { SheetFooter } from 'design/components';
import { useTranslation } from 'design/hooks';
import { useParams } from 'design/router';

import { CLASS_NAME } from 'arm/constants';

import { useHomeContext } from 'arm/client/home/context';
import { PANEL } from 'arm/client/home/constants';

import { Obstacles } from './obstacles';
import { Presets } from './presets';
import { Stations } from './stations';
import { Switch } from './switch';
import { Unsaved } from './unsaved';

const CONTENTS = {
  preset: <Presets />,
  stations: <Stations />,
  obstacles: <Obstacles />,
};

const useSheet = () => {
  const { t } = useTranslation('arm');
  const { id } = useParams();
  const { panelRef, tab } = useHomeContext();

  return {
    'aria-label': t('setup'),
    children: CONTENTS[tab],
    className: `${CLASS_NAME}__panel`,
    footer: id ? null : (
      <SheetFooter justifyContent='stretch'>
        <Unsaved />
      </SheetFooter>
    ),
    header: <Switch />,
    id: PANEL,
    ref: panelRef,
  };
};

export { useSheet };
