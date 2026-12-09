import React from 'react';

import { Button, Card as Root, Layout } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';

import { Thumbnail } from 'arm/client/home/panel/stations/thumbnail';
import { Leaving } from 'arm/client/home/panel/stations/leaving';
import { useTitle } from 'arm/client/home/panel/stations/use-title';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

import { Length } from './length';
import { Remove } from './remove';
import { Rotate } from './rotate';

// A belt that's leaving carries off what's on it and goes, so nothing in it changes any more. Edged while the belt is selected, as an obstacle's card is.
const Card: React.FunctionComponent = () => {
  const { id, leaving, length, name } = useBeltContext();
  const { selected } = useHomeContext();
  const title = useTitle({ id });

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto--max-content'
      gap='narrow'
    >
      <Root
        gap='narrow'
        is='li'
        level={selected === id ? 'confirm' : undefined}
      >
        <Thumbnail subject={{ kind: 'belt', length }} />
        <Button className='kicl-text-align-start' {...title} unstyled>
          {name}
        </Button>
        {leaving ? (
          <Leaving />
        ) : (
          <Layout alignItems='center' display='flex' gap='narrower'>
            <div>
              <Length />
              <Rotate />
              <Remove />
            </div>
          </Layout>
        )}
      </Root>
    </Layout>
  );
};

export { Card };
