import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { DROP_TYPE } from 'arm/client/home/context';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

// The grip to drag the shape from onto the floor; where it lands, it goes at the free place nearest the drop.
const Default: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { room, shape, size } = useAddContext();

  return (
    <ListItem>
      <Button
        aria-label={t('obstacle_drag')}
        disabled={!room}
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData(
            DROP_TYPE,
            JSON.stringify({ shape, size })
          );
          event.dataTransfer.effectAllowed = 'copy';
        }}
        size='small'
        variant='secondary'
      >
        <Tb.TbGripVertical aria-hidden />
        {t('obstacle_drag')}
      </Button>
    </ListItem>
  );
};

export { Default };
