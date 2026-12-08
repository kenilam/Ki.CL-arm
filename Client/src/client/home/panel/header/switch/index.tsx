import React from 'react';

import { Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext, type Tab, TABS } from 'arm/client/home/context';

const Switch: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { logging, setLogging, setTab, tab } = useHomeContext();

  return (
    <Segmented
      aria-label={t('setup')}
      collapse='scroll'
      onValueChange={(value) => {
        setLogging(false);
        setTab(value as Tab);
      }}
      value={logging ? '' : tab}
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
