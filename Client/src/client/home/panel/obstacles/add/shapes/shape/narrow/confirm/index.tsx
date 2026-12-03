import React from 'react';

import { Button, Dialog, List, ListItem, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useAdding, useFloorContext } from 'arm/client/home/context';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';

// Asks before adding; on yes the obstacle goes to the free place nearest the centre of the view, the panel closes so it shows, and the view centres on it.
const Confirm: React.FunctionComponent<{
  onClose: () => void;
  open: boolean;
}> = ({ onClose, open }) => {
  const { t } = useTranslation('arm');
  const { centreRef, hidePanel } = useFloorContext();
  const adding = useAdding();
  const { name, size } = useShapeContext();

  return (
    <Dialog
      aria-label={t('obstacle_add')}
      closable='keyboard'
      footer={
        <List autoFlow='column' gap='narrow' justifyContent='center'>
          <ListItem>
            <Button onClick={onClose} size='small' variant='secondary'>
              {t('obstacle_cancel')}
            </Button>
          </ListItem>
          <ListItem>
            <Button
              onClick={() => {
                if (
                  adding({
                    at: centreRef.current,
                    reveal: false,
                    shape: name,
                    size,
                  })
                ) {
                  hidePanel();
                }

                onClose();
              }}
              size='small'
            >
              {t('obstacle_place')}
            </Button>
          </ListItem>
        </List>
      }
      onClose={onClose}
      open={open}
      role='alertdialog'
    >
      <Text>
        {t('obstacle_confirm', { shape: t('shape', { context: name }) })}
      </Text>
    </Dialog>
  );
};

export { Confirm };
