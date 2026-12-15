import React from 'react';

import { Button } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

const Remove: React.FunctionComponent<Props> = ({ id }) => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { discard } = useWorkspaceContext();

  return (
    <Button
      onClick={() => {
        return discard(id);
      }}
      size='small'
      variant='ghost'
    >
      {t('action', { context: 'remove' })}
    </Button>
  );
};

export { Remove };
