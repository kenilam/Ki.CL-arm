import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

const Leaving: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Badge level='warning' size='small' variant='secondary'>
      <Tb.TbLogout aria-hidden />
      {t('leaving')}
    </Badge>
  );
};

export { Leaving };
