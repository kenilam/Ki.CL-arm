import React from 'react';

import classNames from 'classnames';

import { Table, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useStats } from 'arm/client/home/use-stats';

import { Section } from 'arm/client/home/panel/stats/section';

import { Arm } from './arm';

import './styles.scss';

// Each arm's last update, its physics memory and what holds it, named as its card names it (D186). The table scrolls sideways where its words are wider than the card.
const Arms: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout } = useStats();
  const arms = readout.floor?.arms ?? [];

  return (
    <Section kind='arms'>
      {arms.length ? (
        <div
          className={classNames(
            'kicl-contain-inline-size',
            'kicl-overflow-x-auto',
            'kicl-scroll-fade-inline'
          )}
        >
          <Table className={`${CLASS_NAME}__arms`}>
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
        </div>
      ) : (
        <Text variant='secondary'>{t('stats_arms_none')}</Text>
      )}
    </Section>
  );
};

export { Arms };
