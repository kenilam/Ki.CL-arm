import React from 'react';

import { Card as Root, Details, Layout } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Add } from './add';
import { Pallets } from './pallets';
import { Remove } from './remove';
import { Summary } from './summary';

// A station that's leaving finishes what it holds and goes, so nothing in it changes any more.
const Card: React.FunctionComponent = () => {
  const { leaving } = useStationContext();

  return (
    <Root className={`${CLASS_NAME}__station`} is='li'>
      <Details name='stations' summary={<Summary />}>
        <Layout gap='narrower'>
          <section>
            <Pallets />
            {leaving ? null : (
              <Layout
                alignItems='center'
                display='flex'
                gap='narrower'
                justifyContent='space-between'
                wrap
              >
                <aside>
                  <Add />
                  <Remove />
                </aside>
              </Layout>
            )}
          </section>
        </Layout>
      </Details>
    </Root>
  );
};

export { Card };
