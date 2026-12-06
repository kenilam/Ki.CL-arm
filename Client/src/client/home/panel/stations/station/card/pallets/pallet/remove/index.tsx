import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

// Its row goes, or stays while the arm working it finishes (D94), so the station's summary takes the focus.
const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { change } = useHomeContext();
  const { id, name } = usePalletContext();

  return (
    <Button
      aria-label={t('pallet_delete', { name })}
      level='error'
      onClick={(event) => {
        change({ type: 'delete-pallet', id });
        event.currentTarget
          .closest('details')
          ?.querySelector('summary')
          ?.focus();
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
