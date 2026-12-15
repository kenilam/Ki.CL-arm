import React from 'react';

import * as Tb from 'react-icons/tb';

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/versions/constants';
import { useVersionsContext } from 'arm/versions/context';

import { Links } from './links';

import './styles.scss';

const Versions: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { current, ref } = useVersionsContext();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          after={<Tb.TbChevronDown aria-hidden />}
          className={CLASS_NAME}
          justifyContent='space-between'
          ref={ref}
          variant='secondary'
        >
          <Text className='kicl-text-transform-capitalize' is='span'>
            {t('version', { context: current })}
          </Text>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={t('versions')}
        className={`${CLASS_NAME}__list`}
        placement='block-end-end'
      >
        <Links />
      </PopoverContent>
    </Popover>
  );
};

export { Versions };
