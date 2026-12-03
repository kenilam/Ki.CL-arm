import React from 'react';

import { Sheet } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { PANEL } from './constants';
import { Switch } from './switch';

// How the floor is set up, beside the floor and folding away; its tabs are empty for now.
const Panel: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Sheet
      aria-label={t('setup')}
      className={`${CLASS_NAME}__panel`}
      defaultOpen
      header={<Switch />}
      id={PANEL}
    />
  );
};

export { Panel };
