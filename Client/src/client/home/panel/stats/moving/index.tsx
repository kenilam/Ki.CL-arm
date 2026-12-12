import React, { useState } from 'react';

import { Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Section } from 'arm/client/home/panel/stats/section';

import { Arms } from './arms';
import { Misc } from './misc';

const SEGMENTS = ['arms', 'misc'] as const;

type Segment = (typeof SEGMENTS)[number];

// The floor's moving things in one card, switched between the arms and the rest, walkers first, since more will come (D188).
const Moving: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const [segment, setSegment] = useState<Segment>('arms');

  return (
    <Section kind={segment}>
      <Segmented
        aria-label={t('stats_segments')}
        onValueChange={(value) => {
          setSegment(value as Segment);
        }}
        value={segment}
      >
        {SEGMENTS.map((name) => {
          return (
            <SegmentedItem key={name} value={name}>
              {t('stats_title', { context: name })}
            </SegmentedItem>
          );
        })}
      </Segmented>
      {{ arms: <Arms />, misc: <Misc /> }[segment]}
    </Section>
  );
};

export { Moving };
