import React from 'react';

import * as Tb from 'react-icons/tb';

import {
  Badge,
  Input,
  Popover,
  PopoverHint,
  PopoverTrigger,
  Spinner,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { pile } from 'arm/client/home/context';

import { useHint } from 'arm/client/home/panel/use-hint';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

// The count as the field shows it, disabled, with the reason it can't change in the badge's hint, shown when the pallet is selected (D145), and a spinner before the badge that says it while it lasts (D152).
const Locked: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const pallet = usePalletContext();
  const why = pile.locked(pallet);
  const hint = useHint({ id: pallet.id });

  if (!why) {
    return null;
  }

  const reason = t('count_locked', { context: why });

  return (
    <>
      <Spinner label={reason} position='inline' />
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
              aria-label={t('pallet_count', { name: pallet.name })}
              disabled
              type='number'
              unstyled
              value={pallet.cases.length}
            />
          </Badge>
        </PopoverTrigger>
        <PopoverHint aria-hidden placement='block-start-end'>
          {reason}
        </PopoverHint>
      </Popover>
    </>
  );
};

export { Locked };
