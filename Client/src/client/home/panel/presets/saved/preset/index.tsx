import React from 'react';

import { Card, CardTitle, Layout } from 'design/components';

import type { Saved } from 'arm/client/home/context/setup-context/presets';

import {
  Origin,
  Play,
  Summary,
  usePlaying,
} from 'arm/client/home/panel/presets/context';

import { useSaved } from 'arm/client/home/panel/presets/saved/context';

import { Remove } from './remove';

const Preset: React.FunctionComponent<Pick<Saved, 'id'>> = ({ id }) => {
  const { playing } = usePlaying({ id });
  const preset = useSaved({ id });

  return (
    <Card
      header={
        <>
          <CardTitle is='span'>{preset?.name}</CardTitle>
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
          <Summary id={id} />
          <Remove id={id} />
        </section>
      </Layout>
    </Card>
  );
};

export { Preset };
