import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

const Current: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Badge level='confirm' size='small'>
      {t('preset_origin')}
    </Badge>
  );
};

export { Current };
