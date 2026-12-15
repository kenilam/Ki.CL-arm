import React from 'react';

import { Button } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useSave } from './use-save';

const Save: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const save = useSave();

  return (
    <Button
      className='kicl-inline-size-full'
      justifyContent='center'
      onClick={save}
      size='small'
      variant='secondary'
    >
      {t('action', { context: 'save' })}
    </Button>
  );
};

export { Save };
