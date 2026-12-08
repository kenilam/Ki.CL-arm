import React from 'react';

import { Button, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePlace } from './use-place';

const Place: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { onClick } = usePlace();

  return (
    <ListItem>
      <Button onClick={onClick} size='small'>
        {t('obstacle_place')}
      </Button>
    </ListItem>
  );
};

export { Place };
