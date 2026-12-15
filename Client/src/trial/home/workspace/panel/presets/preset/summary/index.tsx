import React from 'react';

import { CardDescription } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

const Summary: React.FunctionComponent<Props> = ({ id }) => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { presets } = useWorkspaceContext();
  const preset = presets.find((each) => {
    return each.id === id;
  });

  if (!preset) {
    return null;
  }

  return (
    <CardDescription className='kicl-font-family-mono' is='span'>
      {t('summary', {
        layers: preset.pile.layers,
        obstacles: preset.obstacles.length,
        stacks: preset.stacks,
      })}
    </CardDescription>
  );
};

export { Summary };
