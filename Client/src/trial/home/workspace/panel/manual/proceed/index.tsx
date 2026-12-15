import React from 'react';

import { Button } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useProceed } from './use-proceed';

const Proceed: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const proceed = useProceed();

  return (
    <Button
      className='kicl-inline-size-full'
      justifyContent='center'
      onClick={proceed}
      size='small'
    >
      {t('action', { context: 'proceed' })}
    </Button>
  );
};

export { Proceed };
