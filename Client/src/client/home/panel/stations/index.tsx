import React from 'react';

import {
  Layout,
  List,
  Segmented,
  SegmentedItem,
  Text,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { Add } from './add';
import { Belt } from './belt';
import { Station } from './station';
import { type Segment, SEGMENTS } from './use-segment';
import { useStations } from './use-stations';

const CARDS = {
  stations: (arm: string) => {
    return <Station arm={arm} key={arm} />;
  },
  belts: (id: string) => {
    return <Belt id={id} key={id} />;
  },
};

// The add card, then the stations or the belts.
const Stations: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { ids, ref, segment, setSegment } = useStations();

  return (
    <Layout gap='narrow'>
      <div>
        <List>
          <Add />
        </List>
        <Segmented
          aria-label={t('segments')}
          onValueChange={(value) => {
            setSegment(value as Segment);
          }}
          value={segment}
        >
          {SEGMENTS.map((name) => {
            return (
              <SegmentedItem key={name} value={name}>
                {t('segment', { context: name })}
              </SegmentedItem>
            );
          })}
        </Segmented>
        <List gap='narrow' ref={ref}>
          {ids.map(CARDS[segment])}
          {ids.length ? null : <Text>{t(`${segment}_none`)}</Text>}
        </List>
      </div>
    </Layout>
  );
};

export { Stations };
