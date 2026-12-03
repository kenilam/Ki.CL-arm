import React from 'react';

import { ListItem, Segmented, SegmentedItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { SHAPES, type Shape } from 'arm/client/home/context';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

// The shapes to choose from; one with no room anywhere at its own size is disabled (D70).
const Shapes: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { choose, roomFor, shape } = useAddContext();

  return (
    <ListItem>
      <Segmented
        aria-label={t('obstacle_shape')}
        onValueChange={(value) => {
          choose(value as Shape);
        }}
        value={shape}
      >
        {(Object.keys(SHAPES) as Shape[]).map((kind) => {
          return (
            <SegmentedItem disabled={!roomFor(kind)} key={kind} value={kind}>
              {t('shape', { context: kind })}
            </SegmentedItem>
          );
        })}
      </Segmented>
    </ListItem>
  );
};

export { Shapes };
