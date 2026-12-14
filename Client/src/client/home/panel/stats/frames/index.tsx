import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useReadout } from 'arm/client/home/use-readout';

import { Figures } from 'arm/client/home/panel/stats/figures';
import * as Graph from 'arm/client/home/panel/stats/graph';
import { Section } from 'arm/client/home/panel/stats/section';

// The page's frame rate leads the readout, its one big figure, with its lows, its frame time and the last 240 frames' times (D186).
const Frames: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { readout, format } = useReadout();

  return (
    <Section kind='fps'>
      <Text is='p' lookLike='h1'>
        {format.count(readout.rate)}
      </Text>
      <Figures
        figures={[
          { name: t('stats_low_one'), value: format.count(readout.lows.one) },
          {
            name: t('stats_low_tenth'),
            value: format.count(readout.lows.tenth),
          },
          { name: t('stats_frame'), value: format.duration(readout.frame) },
        ]}
      />
      <Graph.Frames />
    </Section>
  );
};

export { Frames };
