import React from 'react';

import { Button, ListItem } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const Cancel: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { cancel } = useWorkspaceContext();

  return (
    <ListItem>
      <Button onClick={cancel} size='small' variant='secondary'>
        {t('start_over', { context: 'cancel' })}
      </Button>
    </ListItem>
  );
};

export { Cancel };
