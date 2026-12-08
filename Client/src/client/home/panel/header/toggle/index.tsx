import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

const Toggle: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { logging, setLogging } = useHomeContext();

  return (
    <Button
      aria-label={t('log_label')}
      aria-pressed={logging}
      level='confirm'
      onClick={() => {
        setLogging(!logging);
      }}
      size='small'
      variant={logging ? 'primary' : 'secondary'}
    >
      <Tb.TbFile aria-hidden />
    </Button>
  );
};

export { Toggle };
