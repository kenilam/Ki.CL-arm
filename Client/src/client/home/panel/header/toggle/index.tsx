import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';
import { autofocus } from 'arm/client/home/panel/header/autofocus';

const Toggle: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { pane, setPane } = useHomeContext();
  const pressed = pane === 'log';

  return (
    <Button
      aria-label={t('log_label')}
      aria-pressed={pressed}
      block
      onClick={() => {
        setPane(pressed ? null : 'log');
      }}
      ref={autofocus({ pressed })}
      size='small'
      variant={pressed ? 'primary' : 'secondary'}
    >
      <Tb.TbFile aria-hidden />
    </Button>
  );
};

export { Toggle };
