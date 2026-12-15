import React from 'react';

import { Button, ListItem } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const Proceed: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { cancel, pending, proceed } = useWorkspaceContext();

  const confirm = () => {
    cancel();

    if (!pending) {
      return;
    }

    proceed(pending);
  };

  return (
    <ListItem>
      <Button onClick={confirm} size='small'>
        {t('start_over', { context: 'confirm' })}
      </Button>
    </ListItem>
  );
};

export { Proceed };
