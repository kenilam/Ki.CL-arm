import React from 'react';

import { Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type { Tab } from 'arm/client/home/context/panel-context';

// Switches the panel between its tabs.
const Switch: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { setTab, tab, tabs } = useFloorContext();

  return (
    <Segmented
      aria-label={t('setup')}
      onValueChange={(value) => {
        setTab(value as Tab);
      }}
      value={tab}
    >
      {tabs.map((name) => {
        return (
          <SegmentedItem key={name} value={name}>
            {t('tab', { context: name })}
          </SegmentedItem>
        );
      })}
    </Segmented>
  );
};

export { Switch };
