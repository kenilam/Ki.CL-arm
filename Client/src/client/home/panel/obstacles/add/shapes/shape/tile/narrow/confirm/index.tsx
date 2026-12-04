import React from 'react';

import { Dialog, List, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';
import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/tile/narrow/context';

import { Cancel } from './cancel';
import { Place } from './place';

const Confirm: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = useShapeContext();
  const { asking, close } = useNarrowContext();

  return (
    <Dialog
      aria-label={t('obstacle_add')}
      closable='keyboard'
      footer={
        <List autoFlow='column' gap='narrow' justifyContent='center'>
          <Cancel />
          <Place />
        </List>
      }
      onClose={close}
      open={asking}
      role='alertdialog'
    >
      <Text>
        {t('obstacle_confirm', { shape: t('shape', { context: name }) })}
      </Text>
    </Dialog>
  );
};

export { Confirm };
