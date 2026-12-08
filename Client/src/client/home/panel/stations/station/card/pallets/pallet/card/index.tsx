import React from 'react';

import { Button, Card as Root, Layout } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { pile } from 'arm/client/home/context';

import { Thumbnail } from 'arm/client/home/panel/stations/thumbnail';
import { useTitle } from 'arm/client/home/panel/stations/use-title';

import { Leaving } from 'arm/client/home/panel/stations/leaving';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';
import { Count } from 'arm/client/home/panel/stations/station/card/pallets/pallet/count';
import { Remove } from 'arm/client/home/panel/stations/station/card/pallets/pallet/remove';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import './styles.scss';

const Card: React.FunctionComponent = () => {
  const { cases, id, leaving, name } = usePalletContext();
  const { arm } = useStationContext();
  const title = useTitle({ from: arm, id });

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto--max-content'
      gap='narrower'
    >
      <Root className={`${CLASS_NAME}__pallet`} is='li'>
        <Thumbnail
          subject={{
            kind: 'pallet',
            cases: pile.build({ id, count: cases.length }),
          }}
        />
        <Button className='kicl-text-align-start' {...title} unstyled>
          {name}
        </Button>
        <Layout alignItems='center' display='flex' gap='narrower'>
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
