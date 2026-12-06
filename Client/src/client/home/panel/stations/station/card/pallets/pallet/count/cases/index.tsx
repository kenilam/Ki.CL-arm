import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

const Cases: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { cases } = usePalletContext();

  return (
    <Badge className='kicl-font-family-mono' size='large' variant='secondary'>
      <Tb.TbPackages aria-hidden />
      {t('count_case', { count: cases.length })}
    </Badge>
  );
};

export { Cases };
