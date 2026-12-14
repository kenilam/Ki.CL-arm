import React from 'react';

import { useTranslation } from 'design/hooks';

import { HISTORY } from 'arm/client/home/context';
import { useReadout } from 'arm/client/home/use-readout';

import { Graph } from 'arm/client/home/panel/stats/graph/graph';
import { GraphProvider } from 'arm/client/home/panel/stats/graph/context';

// The floor's pace over the last minute, up to real time, with a gap while it was paused.
const Pace: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const paces = readout.pace.filter((value) => {
    return value !== null;
  });

  return (
    <GraphProvider
      high={1}
      kind='sim'
      label={t('stats_graph_pace', {
        low: format.pace(paces.length ? Math.min(...paces) : null),
        high: format.pace(paces.length ? Math.max(...paces) : null),
      })}
      length={HISTORY.minute}
      reference={{ at: 1, label: t('stats_real_time') }}
      values={readout.pace}
    >
      <Graph />
    </GraphProvider>
  );
};

export { Pace };
