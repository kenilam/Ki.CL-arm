import React from 'react';

import { Button, Input } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { useName } from './use-name';

const Form: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { next } = useWorkspaceContext();
  const { name, setName, submit } = useName();

  return (
    <form
      aria-label={t('label', { context: 'unsaved' })}
      className='kicl-inline-size-full'
      onSubmit={submit}
    >
      <Input
        aria-label={t('label', { context: 'preset_name' })}
        onChange={(event) => {
          return setName(event.currentTarget.value);
        }}
        placeholder={next}
        value={name}
      />
      <Button type='submit' size='small'>
        {t('action', { context: 'save' })}
      </Button>
    </form>
  );
};

export { Form };
