import React from 'react';

import { Sheet } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useFloorContext } from 'arm/client/home/context';

import { PANEL } from './constants';
import { Obstacles } from './obstacles';
import { Switch } from './switch';

const CONTENTS = { preset: null, manual: null, obstacles: <Obstacles /> };

// How the floor is set up, beside the floor and folding away; preset and manual are empty for now.
const Panel: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { panelRef, tab } = useFloorContext();

  return (
    <Sheet
      aria-label={t('setup')}
      className={`${CLASS_NAME}__panel`}
      defaultOpen
      header={<Switch />}
      id={PANEL}
      ref={panelRef}
    >
      {CONTENTS[tab]}
    </Sheet>
  );
};

export { Panel };
