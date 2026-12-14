import React from 'react';

import { useTranslation } from 'design/hooks';

import { HISTORY } from 'arm/client/home/context';
import { useReadout } from 'arm/client/home/use-readout';

import { Graph } from 'arm/client/home/panel/stats/graph/graph';
import { GraphProvider } from 'arm/client/home/panel/stats/graph/context';

// The most the graph shows, in milliseconds, and the frame rate its reference marks.
const HIGH = 40;
const TARGET = 60;

// How long each of the last 240 frames took.
const Frames: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();
  const { frames } = readout;

  return (
    <GraphProvider
      high={HIGH}
      kind='fps'
      label={t('stats_graph_frames', {
        low: format.duration(frames.length ? Math.min(...frames) : 0),
        high: format.duration(frames.length ? Math.max(...frames) : 0),
      })}
      length={HISTORY.frames}
      reference={{
        at: 1000 / TARGET,
        label: t('stats_target', { value: TARGET }),
      }}
      values={frames}
    >
      <Graph />
    </GraphProvider>
  );
};

export { Frames };
