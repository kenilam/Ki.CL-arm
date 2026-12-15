import React from 'react';

// Components
import { Button } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Context
import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

// Spec
import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

/** Removes a preset the operator saved. */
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
