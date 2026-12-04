import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type { Saved } from 'arm/client/home/context/setup-context/presets';

import { useSaved } from 'arm/client/home/panel/presets/saved/context';

const Remove: React.FunctionComponent<Pick<Saved, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { saved } = useFloorContext();
  const preset = useSaved({ id });

  return (
    <Button
      aria-label={t('preset_remove', { name: preset?.name })}
      level='error'
      onClick={() => {
        saved.discard(id);
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
