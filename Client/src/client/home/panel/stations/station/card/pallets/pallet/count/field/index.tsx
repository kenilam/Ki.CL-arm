import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import { Badge, Input } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { useField } from './use-field';

import './styles.scss';

const Field: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = usePalletContext();
  const field = useField();

  return (
    <Badge
      className={classNames(`${CLASS_NAME}__count`, 'kicl-font-family-mono')}
      is='div'
      size='large'
      variant='secondary'
    >
      <Tb.TbPackages aria-hidden />
      <Input
        aria-label={t('pallet_count', { name })}
        step={1}
        type='number'
        {...field}
      />
    </Badge>
  );
};

export { Field };
