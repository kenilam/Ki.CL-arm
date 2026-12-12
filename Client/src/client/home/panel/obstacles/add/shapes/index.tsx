import React from 'react';

import { List } from 'design/components';

import { Group } from './group';
import { GROUPS } from './groups';

const Shapes: React.FunctionComponent = () => {
  return (
    <List gap='normal' separated>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((name) => {
        return <Group key={name} name={name} />;
      })}
    </List>
  );
};

export { Shapes };
