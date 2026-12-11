import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/context';

const Label: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { label, name } = useShapeContext();

  return (
    <Text className='kicl-text-align-center' id={label}>
      {t('shape', { context: name })}
    </Text>
  );
};

export { Label };
