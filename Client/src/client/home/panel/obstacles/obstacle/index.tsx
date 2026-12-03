import React from 'react';

import { Card, Details, List } from 'design/components';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Place } from './place';
import { Preview } from './preview';
import { Remove } from './remove';
import { useName } from './use-name';
import { useOpen } from './use-open';

import './styles.scss';

// One obstacle in a card: its shape in 3D, where it stands, and a button that deletes it.
const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const name = useName({ id });
  const { onToggle, open, ref } = useOpen({ id });

  return (
    <Card className={`${CLASS_NAME}__obstacle`} is='li' ref={ref}>
      <Details name='obstacles' onToggle={onToggle} open={open} summary={name}>
        <List
          alignItems='center'
          autoFlow='column'
          frames='max-content--auto--max-content'
          gap='narrow'
        >
          <Preview id={id} />
          <Place id={id} />
          <Remove id={id} />
        </List>
      </Details>
    </Card>
  );
};

export { Obstacle };
