import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, Popover, PopoverHint, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

const Current: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const label = t('preset_current');

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Badge level='confirm' size='small'>
          <Tb.TbCircleCheck aria-label={label} role='img' />
        </Badge>
      </PopoverTrigger>
      <PopoverHint aria-hidden>{label}</PopoverHint>
    </Popover>
  );
};

export { Current };
