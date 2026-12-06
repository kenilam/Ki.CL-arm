import React from 'react';

import { List, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { cards } from './cards';
import { Station } from './station';
import { useRefocus } from './use-refocus';

const Stations: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const shown = cards(useHomeContext());
  const ref = useRefocus({
    cards: shown
      .map(({ arm }) => {
        return arm;
      })
      .join(),
  });

  return (
    <List gap='narrow' ref={ref}>
      {shown.length ? (
        shown.map(({ arm }) => {
          return <Station arm={arm} key={arm} />;
        })
      ) : (
        <Text>{t('stations_none')}</Text>
      )}
    </List>
  );
};

export { Stations };
