import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePlaying } from 'arm/client/home/panel/presets/context/use-playing';

const Origin: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { origin } = usePlaying({ id });

  return origin ? (
    <Badge level='confirm' size='small'>
      {t('preset_origin')}
    </Badge>
  ) : null;
};

export { Origin };
