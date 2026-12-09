import React from 'react';

import * as Tb from 'react-icons/tb';

import {
  Badge,
  Input,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { useField } from './use-field';

const Field: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = usePalletContext();
  const { hint, input } = useField();

  return (
    <Popover inline open={hint.open}>
      <PopoverTrigger asChild ref={hint.ref}>
        <Badge
          className='kicl-font-family-mono'
          is='div'
          size='large'
          variant='secondary'
        >
          <Tb.TbPackages aria-hidden />
          <Input
            aria-label={t('pallet_count', { name })}
            step={1}
            type='number'
            unstyled
            {...input}
          />
        </Badge>
      </PopoverTrigger>
      <PopoverHint aria-hidden placement='block-start-end'>
        {t('adjust', { context: 'case_count' })}
      </PopoverHint>
    </Popover>
  );
};

export { Field };
