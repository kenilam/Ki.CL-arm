import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useShapeContext } from 'arm/client/home/panel/context/obstacles/add/shapes/shape/context';

// The shape's name under its tile, which also names the tile's button.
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
