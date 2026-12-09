import React from 'react';

import { Button, Card as Root, Layout } from 'design/components';

import { pile } from 'arm/client/home/context';

import { Thumbnail } from 'arm/client/home/panel/stations/thumbnail';

import { Leaving } from 'arm/client/home/panel/stations/leaving';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';
import { Count } from 'arm/client/home/panel/stations/station/card/pallets/pallet/count';
import { Remove } from 'arm/client/home/panel/stations/station/card/pallets/pallet/remove';

import { useCard } from './use-card';

const Card: React.FunctionComponent = () => {
  const { cases, id, leaving, name } = usePalletContext();
  const { selected, title } = useCard();

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto--max-content'
      gap='narrow'
    >
      <Root gap='narrow' is='li' level={selected ? 'confirm' : undefined}>
        <Thumbnail
          subject={{
            kind: 'pallet',
            cases: pile.build({ id, count: cases.length }),
          }}
        />
        <Button className='kicl-text-align-start' {...title} unstyled>
          {name}
        </Button>
        <Layout alignItems='center' display='flex' gap='narrow'>
          <div>
            <Count />
            {leaving ? <Leaving /> : <Remove />}
          </div>
        </Layout>
      </Root>
    </Layout>
  );
};

export { Card };
