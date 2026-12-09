import React from 'react';

import { Card as Root, Details, Layout } from 'design/components';

import { useLanded } from 'arm/client/home/panel/stations/use-landed';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Footer } from './footer';
import { Pallets } from './pallets';
import { Summary } from './summary';
import { useOpen } from './use-open';

// A station that's leaving finishes what it holds and goes, so nothing in it changes any more. Edged while it's open, which is while its arm or one of its pallets is selected, as an obstacle's card is.
const Card: React.FunctionComponent = () => {
  const { arm, leaving } = useStationContext();
  const { onFocus, onToggle, open, ref } = useOpen();

  useLanded({
    focus: () => {
      ref.current?.querySelector('summary')?.focus();
    },
    id: arm,
  });

  return (
    <Root is='li' level={open ? 'confirm' : undefined} ref={ref}>
      <Details
        name='stations'
        onFocus={onFocus}
        onToggle={onToggle}
        open={open}
        summary={<Summary />}
      >
        <Layout gap='narrow'>
          <section>
            <Pallets />
            {leaving ? null : <Footer />}
          </section>
        </Layout>
      </Details>
    </Root>
  );
};

export { Card };
