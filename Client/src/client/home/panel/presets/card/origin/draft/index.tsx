import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, Popover, PopoverHint, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

const Draft: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const label = t('preset_draft');

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Badge variant='secondary'>
          <Tb.TbFilePencil aria-label={label} role='img' />
        </Badge>
      </PopoverTrigger>
      <PopoverHint aria-hidden>{label}</PopoverHint>
    </Popover>
  );
};

export { Draft };
