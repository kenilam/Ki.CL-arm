import React from 'react';

import { HyperLink } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/preset/use-preset';

// The way back to the draft made from this preset, at the root.
const Draft: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { drafted } = usePreset({ id });

  return drafted ? <HyperLink to='..'>{t('preset_draft')}</HyperLink> : null;
};

export { Draft };
