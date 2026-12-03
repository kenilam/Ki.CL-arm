import React, { useState } from 'react';

import { Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { TABS } from './constants';

// Switches the panel between its tabs; what each shows comes later.
const Switch: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const [tab, setTab] = useState<(typeof TABS)[number]>('preset');

  return (
    <Segmented
      aria-label={t('setup')}
      onValueChange={(value) => {
        setTab(value as (typeof TABS)[number]);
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
