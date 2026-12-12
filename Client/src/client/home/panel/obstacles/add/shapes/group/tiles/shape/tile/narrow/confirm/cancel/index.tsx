import React from 'react';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/tile/narrow/context';

const Cancel: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { close } = useNarrowContext();

  return (
    <ListItem>
      <Button onClick={close} size='small' variant='secondary'>
        {t('obstacle_cancel')}
      </Button>
    </ListItem>
  );
};

export { Cancel };
