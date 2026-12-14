import React from 'react';

import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Figures } from 'arm/client/home/panel/stats/figures';
import * as Graph from 'arm/client/home/panel/stats/graph';
import { Section } from 'arm/client/home/panel/stats/section';

// The arms' physics memory, all of it and the largest arm's, and every 5 s since the page opened (D186).
const Memory: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const { floor, memory } = readout;
  const heaps = (floor?.arms ?? []).map(({ heap }) => {
    return heap;
  });

  return (
    <Section kind='mem'>
      <Figures
        figures={[
          { name: t('stats_total'), value: format.memory(floor?.heap ?? 0) },
          {
            name: t('stats_largest'),
            value: format.memory(Math.max(0, ...heaps)),
          },
          {
            name: t('stats_peak'),
            value: format.memory(Math.max(floor?.heap ?? 0, ...memory)),
          },
        ]}
      />
      <Graph.Memory />
    </Section>
  );
};

export { Memory };
