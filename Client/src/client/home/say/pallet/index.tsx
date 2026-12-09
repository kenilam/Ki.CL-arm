import React, { type PropsWithChildren } from 'react';

import classNames from 'classnames';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Names } from 'arm/client/home/context';

import { Picture } from 'arm/client/home/say/picture';

// Every line shows a pallet as its picture and number, and a screen reader hears the name its card gave it; that name isn't selectable, so a copied line holds only what shows (D135, D144).
const Pallet: React.FunctionComponent<
  PropsWithChildren<{ pallet: Names['pallet'] }>
> = ({ children, pallet }) => {
  const { t } = useTranslation('arm');

  return (
    <>
      <Text
        className={classNames('kicl-hidden', 'kicl-user-select-none')}
        is='span'
      >
        {pallet?.number
          ? t('pallet_name', { number: pallet.number })
          : t('pallet_unnumbered')}
      </Text>
      <Text aria-hidden className='kicl-text-nowrap' dense is='span'>
        {pallet ? <Picture subject={pallet.picture} /> : null} {children}
      </Text>
    </>
  );
};

export { Pallet };
