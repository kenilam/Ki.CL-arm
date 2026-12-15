import React from 'react';

import { Card } from 'design/components';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { Name } from './name';
import { Play } from './play';
import { Remove } from './remove';
import { Summary } from './summary';

import type * as Spec from 'arm/trial/home/spec';

type Props = Pick<Spec.Preset, 'id'>;

const Preset: React.FunctionComponent<Props> = ({ id }) => {
  const { active, presets } = useWorkspaceContext();
  const preset = presets.find((each) => {
    return each.id === id;
  });

  if (!preset) {
    return null;
  }

  return (
    <Card
      is='li'
      level={preset.id === active ? 'confirm' : undefined}
      header={
        <>
          <Name id={id} />
          <Summary id={id} />
          <Play id={id} />
        </>
      }
    >
      {preset.saved ? <Remove id={id} /> : null}
    </Card>
  );
};

export { Preset };
