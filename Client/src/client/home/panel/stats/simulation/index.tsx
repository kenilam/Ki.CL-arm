import React from 'react';

import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Figures } from 'arm/client/home/panel/stats/figures';
import * as Graph from 'arm/client/home/panel/stats/graph';
import { Section } from 'arm/client/home/panel/stats/section';

// Whether the floor keeps up with real time, and how much of each update the arms take, with the last minute of each (D186). Pace and load are two graphs, since they don't share a scale.
const Simulation: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const { floor } = readout;

  return (
    <Section kind='sim'>
      <Figures
        figures={[
          { name: t('stats_pace'), value: format.pace(floor?.pace ?? null) },
          { name: t('stats_load'), value: format.share(floor?.load ?? 0) },
          {
            name: t('stats_slowest'),
            value: format.duration(floor?.slowest ?? 0),
          },
          { name: t('stats_steps'), value: format.tenths(floor?.steps ?? 0) },
          { name: t('stats_built'), value: format.count(floor?.built ?? 0) },
          { name: t('stats_cases'), value: format.count(floor?.cases ?? 0) },
        ]}
      />
      <Graph.Pace />
      <Graph.Load />
    </Section>
  );
};

export { Simulation };
