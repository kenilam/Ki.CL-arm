import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

const Origin: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { origin } = usePresetContext();

  return origin ? (
    <Badge level='confirm' size='small'>
      {t('preset_origin')}
    </Badge>
  ) : null;
};

export { Origin };
