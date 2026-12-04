import React from 'react';

import classNames from 'classnames';

import { Card, Details, Layout, List, ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { shapeOf } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/context/obstacles/context';
import { Remove } from './remove';
import { Rotate } from './rotate';
import { Size } from './size';
import { useExtent } from './use-extent';
import { useName } from './context';
import { useOpen } from './use-open';

import './styles.scss';

// One obstacle in a card: its shape in 3D beside its name, then its size, a button that turns it and one that deletes it.
const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const name = useName({ id });
  const extent = useExtent({ id });
  const { onToggle, open, ref } = useOpen({ id });

  return (
    <Card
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
        summary={
          <List
            alignItems='center'
            autoFlow='column'
            frames='max-content--auto'
            gap='narrow'
          >
            <ListItem>
              <Preview shape={shapeOf({ id })} size={extent} />
            </ListItem>
            <ListItem>{name}</ListItem>
          </List>
        }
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
              <Size id={id} />
              <Rotate id={id} />
            </List>
            <Remove id={id} />
          </section>
        </Layout>
      </Details>
    </Card>
  );
};

export { Obstacle };
