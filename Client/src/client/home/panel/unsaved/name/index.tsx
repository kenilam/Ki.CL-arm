import React from 'react';

import { Input } from 'design/components';
import { useTranslation } from 'design/hooks';

const Name: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Input
      aria-label={t('draft_name')}
      name='name'
      placeholder={t('draft_name')}
      required
    />
  );
};

export { Name };
