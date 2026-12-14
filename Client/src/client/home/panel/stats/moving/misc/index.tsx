import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Figures } from 'arm/client/home/panel/stats/figures';
import { Table } from 'arm/client/home/panel/stats/moving/table';

import { Walker } from './walker';

// What moves on the floor besides the arms, walkers first, since more will come: their share of each update, then each walker, named as its card names it (D188).
const Misc: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const walkers = readout.floor?.walkers ?? [];

  return (
    <>
      <Figures
        figures={[
          {
            name: t('stats_walking'),
            value: format.share(readout.floor?.walking ?? 0),
          },
        ]}
      />
      {walkers.length ? (
        <Table>
          <thead>
            <tr>
              <th scope='col'>{t('stats_walker')}</th>
              <th scope='col'>{t('stats_took')}</th>
              <th scope='col'>{t('stats_searches')}</th>
              <th scope='col'>{t('stats_state')}</th>
            </tr>
          </thead>
          <tbody>
            {walkers.map((walker) => {
              return <Walker key={walker.walker} walker={walker} />;
            })}
          </tbody>
        </Table>
      ) : (
        <Text variant='secondary'>{t('stats_walkers_none')}</Text>
      )}
    </>
  );
};

export { Misc };
