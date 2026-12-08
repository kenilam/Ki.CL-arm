import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import {
  Badge,
  Input,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { pile } from 'arm/client/home/context';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

// The count as the field shows it, disabled, with the reason it can't change on the badge.
const Locked: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const pallet = usePalletContext();
  const why = pile.locked(pallet);

  if (!why) {
    return null;
  }

  const reason = t('count_locked', { context: why });

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Badge
          className={classNames(
            `${CLASS_NAME}__count`,
            'kicl-font-family-mono'
          )}
          is='div'
          size='large'
          variant='secondary'
        >
          <Tb.TbPackages aria-hidden />
          <Input
            aria-label={t('pallet_count', { name: pallet.name })}
            disabled
            type='number'
            value={pallet.cases.length}
          />
          <span className='kicl-hidden'>{reason}</span>
        </Badge>
      </PopoverTrigger>
      <PopoverHint aria-hidden>{reason}</PopoverHint>
    </Popover>
  );
};

export { Locked };
