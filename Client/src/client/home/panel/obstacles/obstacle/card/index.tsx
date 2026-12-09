import React from 'react';

import { Card as Root, Details, Layout, List } from 'design/components';

import { Remove } from './remove';
import { Summary } from './summary';
import { Rotate } from './rotate';
import { Size } from './size';
import { useOpen } from './use-open';

const Card: React.FunctionComponent = () => {
  const { onToggle, open, ref } = useOpen();

  return (
    <Root is='li' level={open ? 'confirm' : undefined} ref={ref}>
      <Details
        name='obstacles'
        onToggle={onToggle}
        open={open}
        summary={<Summary />}
      >
        <Layout
          alignItems='center'
          autoFlow='column'
          frames='auto--max-content'
          gap='narrower'
        >
          <section>
            <List
              alignItems='center'
              autoFlow='column'
              frames='max-content--auto'
              gap='narrower'
            >
              <Size />
              <Rotate />
            </List>
            <Remove />
          </section>
        </Layout>
      </Details>
    </Root>
  );
};

export { Card };
