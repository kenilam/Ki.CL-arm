import React from 'react';

import { List } from 'design/components';

import type { Line as Spec } from 'arm/client/home/context';

import { Line } from 'arm/client/home/panel/log/line';

// A run's lines, newest first.
const Lines: React.FunctionComponent<{ lines: Spec[] }> = ({ lines }) => {
  return (
    <List gap='narrower' is='ol' separated>
      {lines.map((line) => {
        return <Line key={line.id} line={line} />;
      })}
    </List>
  );
};

export { Lines };
