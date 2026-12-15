import React from 'react';

// Components
import { Heading } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

import { TITLE_ID } from 'arm/trial/home/workspace/panel/confirm/constants';

const Title: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });

  return (
    <Heading dense id={TITLE_ID} is='h2' lookLike='h4'>
      {t('start_over', { context: 'title' })}
    </Heading>
  );
};

export { Title };
