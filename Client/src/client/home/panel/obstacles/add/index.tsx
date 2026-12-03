import React from 'react';

import { Card } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { AddProvider } from './context';
import { Form } from './form';

// A card to add an obstacle: a shape, its size, and the button that places it.
const Add: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Card
      className={`${CLASS_NAME}__obstacle`}
      header={t('obstacle_add')}
      is='li'
    >
      <AddProvider>
        <Form />
      </AddProvider>
    </Card>
  );
};

export { Add };
