import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, List, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Leaving } from 'arm/client/home/panel/stations/station/card/leaving';

const Summary: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { leaving, name, pallets } = useStationContext();
  const count = pallets.length;

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content'
      gap='narrow'
    >
      <ListItem>{name}</ListItem>
      <ListItem>
        {leaving ? (
          <Leaving />
        ) : (
          <Badge
            className='kicl-font-family-mono'
            size='small'
            variant='secondary'
          >
            <Tb.TbStack2 aria-hidden />
            <span aria-hidden>{count}</span>
            <span className='kicl-hidden'>{t('count_pallet', { count })}</span>
          </Badge>
        )}
      </ListItem>
    </List>
  );
};

export { Summary };
