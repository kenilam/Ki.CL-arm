import React from 'react';

import { Card, CardTitle } from 'design/components';

import type { Preset as Spec } from 'arm/client/home/context/setup-context/presets';

import { Draft } from './draft';
import { Play } from './play';
import { Remove } from './remove';
import { Summary } from './summary';
import { usePreset } from './use-preset';

// One preset: edged green while it plays, a link to the draft made from it, and a remove button when it's the visitor's own.
const Preset: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { name, playing, preset } = usePreset({ id });

  return (
    <Card
      header={
        <>
          <CardTitle is='span'>{name}</CardTitle>
          <Summary id={id} />
          <Play id={id} />
        </>
      }
      is='li'
      level={playing ? 'confirm' : undefined}
    >
      <Draft id={id} />
      {preset?.name ? <Remove id={id} /> : null}
    </Card>
  );
};

export { Preset };
