import React from 'react';

import classNames from 'classnames';

import { Popover, PopoverHint, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useStageContext } from 'arm/client/home/stage/context';

// The reason, as a hint pointing at what keeps it there, where that pallet or arm places the anchor (D164).
const Stays: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { anchor, stays } = useStageContext();

  return (
    <Popover inline open={!!stays?.open && stays.placed}>
      <PopoverTrigger asChild>
        <span
          aria-hidden
          className={classNames(
            'kicl-pointer-events-none',
            'kicl-position-absolute'
          )}
          ref={anchor}
        />
      </PopoverTrigger>
      <PopoverHint aria-hidden>
        {stays ? t('move_locked', { context: stays.why }) : null}
      </PopoverHint>
    </Popover>
  );
};

export { Stays };
