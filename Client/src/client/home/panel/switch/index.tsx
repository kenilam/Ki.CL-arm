import React from 'react';

import { Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext, type Tab, TABS } from 'arm/client/home/context';

// Switches the panel between its tabs.
const Switch: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { setTab, tab } = useHomeContext();

  return (
    <Segmented
      aria-label={t('setup')}
      onValueChange={(value) => {
        setTab(value as Tab);
      }}
      value={tab}
    >
      {TABS.map((name) => {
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
