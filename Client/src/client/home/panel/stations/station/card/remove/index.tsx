import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

// Its name says which station, beside a visible label telling it from a pallet's delete. The button goes once the station is leaving, so its card's summary takes the focus.
const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { change } = useHomeContext();
  const { hex, name } = useStationContext();

  return (
    <Button
      aria-label={t('station_delete', { name })}
      level='error'
      onClick={(event) => {
        void change({ type: 'delete-station', hex });
        event.currentTarget
          .closest('details')
          ?.querySelector('summary')
          ?.focus();
      }}
      size='small'
      variant='secondary'
    >
      <Tb.TbTrash aria-hidden />
      {t('station_remove')}
    </Button>
  );
};

export { Remove };
