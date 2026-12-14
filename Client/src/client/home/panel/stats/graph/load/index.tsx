import React from 'react';

import { useTranslation } from 'design/hooks';

import { HISTORY } from 'arm/client/home/context';
import { useReadout } from 'arm/client/home/use-readout';

import { Graph } from 'arm/client/home/panel/stats/graph/graph';
import { GraphProvider } from 'arm/client/home/panel/stats/graph/context';

// The most the graph shows: twice a whole update, so one slow update, like the first while the arms load, doesn't flatten the rest.
const MOST = 2;

// The arms' load over the last minute, against a whole update; it rises past it when an update took longer.
const Load: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const { load } = readout;

  return (
    <GraphProvider
      high={Math.min(MOST, Math.max(1, ...load))}
      kind='sim'
      label={t('stats_graph_load', {
        low: format.share(load.length ? Math.min(...load) : 0),
        high: format.share(load.length ? Math.max(...load) : 0),
      })}
      length={HISTORY.minute}
      reference={{ at: 1, label: t('stats_budget') }}
      values={load}
    >
      <Graph />
    </GraphProvider>
  );
};

export { Load };
