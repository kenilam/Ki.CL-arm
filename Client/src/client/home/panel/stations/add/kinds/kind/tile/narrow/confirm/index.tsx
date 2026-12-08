import React from 'react';

import { Dialog, List, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';
import { useNarrowContext } from 'arm/client/home/panel/stations/add/kinds/kind/tile/narrow/context';

import { Cancel } from './cancel';
import { Place } from './place';

const Confirm: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { kind } = useKindContext();
  const { asking, close } = useNarrowContext();

  return (
    <Dialog
      aria-label={t('kind_add')}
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
      <Text>{t('kind_confirm', { context: kind })}</Text>
    </Dialog>
  );
};

export { Confirm };
