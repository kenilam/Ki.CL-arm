import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import * as Tb from 'react-icons/tb';

import { useTranslation } from 'design/hooks';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { toElement } from 'arm/trial/home/workspace/stage/overlays';

const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { select, selected, withdraw } = useStageContext();

  if (!selected) {
    return null;
  }

  return (
    <Button
      aria-label={t('action', { context: 'remove_obstacle' })}
      className={classNames(
        'kicl-inset-block-start-0',
        'kicl-inset-inline-start-0',
        'kicl-position-absolute'
      )}
      onClick={() => {
        select(null);
        withdraw(selected);
      }}
      ref={toElement('remove')}
      style={{ visibility: 'hidden' }}
      variant='secondary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
