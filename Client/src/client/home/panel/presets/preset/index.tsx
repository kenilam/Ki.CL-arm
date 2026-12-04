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
          <CardTitle is='span'>{name}</CardTitle>
          <Layout gap='narrow'>
            <aside>
              <Origin id={id} />
              <Play id={id} />
            </aside>
          </Layout>
        </>
      }
      is='li'
      level={playing ? 'confirm' : undefined}
    >
      <Layout
        alignItems='center'
        autoFlow='column'
        frames='auto--max-content'
        gap='narrower'
        justifyContent='start'
      >
        <section>
          <Summary id={id} />
          {preset?.name ? <Remove id={id} /> : null}
        </section>
      </Layout>
    </Card>
  );
};

export { Preset };
