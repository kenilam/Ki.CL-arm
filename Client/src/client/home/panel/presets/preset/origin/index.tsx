import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePlaying } from 'arm/client/home/panel/presets/preset/use-playing';

// Marks the preset the draft came from, while the draft plays.
const Origin: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { origin } = usePlaying({ id });

  return origin ? (
    <Badge size='small' level='confirm'>
      {t('preset_origin')}
    </Badge>
  ) : null;
};

export { Origin };
