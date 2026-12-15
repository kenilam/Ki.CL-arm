import React from 'react';

import { Heading } from 'design/components';

import { useTranslation } from 'design/hooks';

const Title: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });

  return (
    <Heading is='h1' className='kicl-hidden'>
      {t('experiment')}
    </Heading>
  );
};

export { Title };
