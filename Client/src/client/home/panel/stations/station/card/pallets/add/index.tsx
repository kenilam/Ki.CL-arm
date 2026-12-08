import React, { useId } from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import {
  Button,
  Card,
  Layout,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useAdd } from './use-add';

import './styles.scss';

// A card the size of a pallet's, the plus where a pallet's picture is and the words where its name is. One with no free slot stays focusable, so its hint can say why; the reason describes it for a screen reader.
const Add: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { onClick, reason } = useAdd();
  const hint = useId();
  const why = reason ? t('kind_none', { context: reason }) : null;
  const button = (
    <Button
      aria-describedby={why ? hint : undefined}
      aria-disabled={reason !== null}
      className='kicl-inline-size-full'
      onClick={onClick}
      unstyled
    >
      <Layout alignItems='center' autoFlow='column' frames='max-content--auto'>
        <span>
          <Tb.TbPlus
            aria-hidden
            className={classNames(
              `${CLASS_NAME}__add-pallet`,
              'kicl-padding-narrower'
            )}
          />
          <span>{t('pallet_add')}</span>
        </span>
      </Layout>
    </Button>
  );

  return (
    <Card is='li'>
      {why ? (
        <Popover inline>
          <PopoverTrigger asChild>{button}</PopoverTrigger>
          <PopoverHint aria-hidden>{why}</PopoverHint>
        </Popover>
      ) : (
        button
      )}
      {why ? (
        <span hidden id={hint}>
          {why}
        </span>
      ) : null}
    </Card>
  );
};

export { Add };
