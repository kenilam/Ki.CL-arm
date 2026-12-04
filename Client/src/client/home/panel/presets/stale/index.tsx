import React from 'react';

import { Status } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

const Stale: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { draft, saved } = useFloorContext();

  return draft.stale || saved.stale ? (
    <Status level='warning' message={t('presets_stale')} />
  ) : null;
};

export { Stale };
