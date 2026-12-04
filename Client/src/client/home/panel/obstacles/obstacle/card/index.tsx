import React from 'react';

import classNames from 'classnames';

import { Card as Root, Details, Layout, List } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { Remove } from './remove';
import { Summary } from './summary';
import { Rotate } from './rotate';
import { Size } from './size';
import { useOpen } from './use-open';

import './styles.scss';

// One obstacle in a card: its shape in 3D beside its name, then its size, a button that turns it and one that deletes it.
const Card: React.FunctionComponent = () => {
  const { onToggle, open, ref } = useOpen();

  return (
    <Root
      className={classNames(`${CLASS_NAME}__obstacle`, {
        [`${CLASS_NAME}__obstacle--selected`]: open,
      })}
      is='li'
      ref={ref}
    >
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
