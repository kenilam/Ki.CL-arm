import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Table } from 'arm/client/home/panel/stats/moving/table';

import { Arm } from './arm';

// Each arm's last update, its physics memory and what holds it, named as its card names it (D186).
const Arms: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout } = useReadout();
  const arms = readout.floor?.arms ?? [];

  return arms.length ? (
    <Table>
      <thead>
        <tr>
          <th scope='col'>{t('stats_arm')}</th>
          <th scope='col'>{t('stats_update')}</th>
          <th scope='col'>{t('stats_title_mem')}</th>
          <th scope='col'>{t('stats_state')}</th>
        </tr>
      </thead>
      <tbody>
        {arms.map((arm) => {
          return <Arm arm={arm} key={arm.arm} />;
        })}
      </tbody>
    </Table>
  ) : (
    <Text variant='secondary'>{t('stats_arms_none')}</Text>
  );
};

export { Arms };
