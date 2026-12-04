import React, { type PropsWithChildren } from 'react';

import { Card as Root, CardTitle, Layout } from 'design/components';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { Origin } from './origin';
import { Play } from './play';
import { Summary } from './summary';

const Card: React.FunctionComponent<PropsWithChildren> = ({ children }) => {
  const { name, playing } = usePresetContext();

  return (
    <Root
      header={
        <>
          <CardTitle is='span'>{name}</CardTitle>
          <Layout gap='narrow' alignItems='center'>
            <aside>
              <Origin />
              <Play />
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
          <Summary />
          {children}
        </section>
      </Layout>
    </Root>
  );
};

export { Card };
