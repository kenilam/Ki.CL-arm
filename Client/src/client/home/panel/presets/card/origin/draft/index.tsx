import React from 'react';

import classNames from 'classnames';

import * as Tb from 'react-icons/tb';

import { Popover, PopoverHint, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

const Draft: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const label = t('preset_draft');

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Tb.TbPaperclip
          aria-label={label}
          className={classNames(
            'kicl-margin-block-narrower',
            'kicl-margin-inline-narrower'
          )}
          role='img'
        />
      </PopoverTrigger>
      <PopoverHint aria-hidden>{label}</PopoverHint>
    </Popover>
  );
};

export { Draft };
