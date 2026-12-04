import React, { type PropsWithChildren } from 'react';

import { Card, CardTitle, Layout } from 'design/components';

import type { Preset as Spec } from 'arm/client/home/context/setup-context/presets';

import { Origin } from './origin';
import { Play } from './play';
import { Summary } from './summary';
import { usePlaying } from './use-playing';

// One preset under `name`: edged green while it plays, a badge on the one the draft came from while the draft plays, and what the list puts beside its counts.
const Preset: React.FunctionComponent<
  PropsWithChildren<{ preset: Spec; name: string }>
> = ({ children, name, preset }) => {
  const { id } = preset;
  const { playing } = usePlaying({ id });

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
      >
        <section>
          <Summary {...preset} />
          {children}
        </section>
      </Layout>
    </Card>
  );
};

export { Preset };
