import React from 'react';

import { Heading } from 'design/components';
import { useTranslation } from 'design/hooks';

const Title: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Heading className='kicl-hidden' is='h1'>
      {t('experiment')}
    </Heading>
  );
};

export { Title };
