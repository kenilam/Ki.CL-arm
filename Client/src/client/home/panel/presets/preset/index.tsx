import React from 'react';

import { Card, CardTitle, Layout } from 'design/components';

import type { Preset as Spec } from 'arm/client/home/context/setup-context/presets';

import { Origin } from './origin';
import { Play } from './play';
import { Remove } from './remove';
import { Summary } from './summary';
import { usePreset } from './use-preset';

// One preset: edged green while it plays, a badge on the one the draft came from while the draft plays, and a remove button when it's the visitor's own.
const Preset: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { name, playing, preset } = usePreset({ id });

  return (
    <Card
      header={
        <>
          <Layout gap='narrowest' justifyItems='start'>
            <CardTitle is='span'>
              <Origin id={id} />
              {name}
            </CardTitle>
          </Layout>
          <Summary id={id} />
          <Play id={id} />
        </>
      }
      is='li'
      level={playing ? 'confirm' : undefined}
    >
      {preset?.name ? <Remove id={id} /> : null}
    </Card>
  );
};

export { Preset };
