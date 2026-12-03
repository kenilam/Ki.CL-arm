import React, { useState } from 'react';

import * as Tb from 'react-icons/tb';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

import { Confirm } from './confirm';

// On a small screen the panel fills it and a shape can't be dragged out, so it's added with a tap and a confirmation, which then clears the panel to show it.
const Narrow: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { room } = useAddContext();
  const [asking, setAsking] = useState(false);

  return (
    <ListItem>
      <Button
        disabled={!room}
        onClick={() => {
          setAsking(true);
        }}
        size='small'
      >
        <Tb.TbPlus aria-hidden />
        {t('obstacle_place')}
      </Button>
      <Confirm
        onClose={() => {
          setAsking(false);
        }}
        open={asking}
      />
    </ListItem>
  );
};

export { Narrow };
