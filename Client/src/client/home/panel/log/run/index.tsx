import React from 'react';

import { Details, Text } from 'design/components';

import type { Run as Spec } from 'arm/client/home/context';

import { Lines } from 'arm/client/home/panel/log/lines';

import { useRun } from './use-run';

// A past run, folded into a disclosure as production's log folded its runs (D143); one with no line to show isn't listed.
const Run: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const run = useRun({ id });

  return run ? (
    <Details
      summary={
        <Text dense is='span'>
          {run.summary}
        </Text>
      }
    >
      <Lines lines={run.lines} />
    </Details>
  ) : null;
};

export { Run };
