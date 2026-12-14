import React from 'react';

import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Graph } from 'arm/client/home/panel/stats/graph/graph';
import { GraphProvider } from 'arm/client/home/panel/stats/graph/context';

// The arms' memory every 5 s since the page opened, up to its peak.
const Memory: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const { floor, memory } = readout;
  const peak = Math.max(1, floor?.heap ?? 0, ...memory);

  return (
    <GraphProvider
      high={peak}
      kind='mem'
      label={t('stats_graph_mem', {
        low: format.memory(memory.length ? Math.min(...memory) : 0),
        high: format.memory(peak),
      })}
      length={memory.length}
      reference={{ at: peak, label: format.memory(peak) }}
      values={memory}
    >
      <Graph />
    </GraphProvider>
  );
};

export { Memory };
