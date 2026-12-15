import React from 'react';

import { List } from 'design/components';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';
import { type Entry } from 'arm/trial/home/spec';

import { Step } from './step';

type Props = Pick<Entry, 'run'>;

const Steps: React.FunctionComponent<Props> = ({ run }) => {
  const { log } = useWorkspaceContext();

  return (
    <List gap='narrower' is='ol'>
      {log
        .filter((entry) => {
          return entry.run === run;
        })
        .map(({ id }) => {
          return <Step id={id} key={id} />;
        })}
    </List>
  );
};

export { Steps };
