import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

const Save: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Button aria-label={t('draft_save')} size='small' type='submit'>
      <Tb.TbDeviceFloppy aria-hidden />
    </Button>
  );
};

export { Save };
