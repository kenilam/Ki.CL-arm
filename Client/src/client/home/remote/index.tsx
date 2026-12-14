import React from 'react';

import * as Tb from 'react-icons/tb';

import {
  Button,
  type ButtonProps,
  Popover,
  PopoverTrigger,
  Spinner,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { Hint } from './hint';
import { useRemote } from './use-remote';

const ICONS = {
  true: <Tb.TbCloudCheck aria-hidden />,
  false: <Tb.TbCloudOff aria-hidden />,
  remote_moving: <Spinner position='inline' />,
  remote_starting: <Spinner position='inline' />,
};

// The remote mode button, in the frame's corner while the panel is closed and first in the panel's header while it's open, as the play button is in both (D219). Its name is hidden in its content rather than given as `aria-label`, so the hint is this one, with the count and what's under way, and not the button's own.
const Remote: React.FunctionComponent<Pick<ButtonProps, 'size'>> = ({
  size,
}) => {
  const { t } = useTranslation('arm');
  const { button, status, wish } = useRemote();

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Button
          {...button}
          after={<span className='kicl-hidden'>{t('remote_label')}</span>}
          block
          level={wish ? 'confirm' : undefined}
          size={size}
          variant='secondary'
        >
          {ICONS[String(status) as keyof typeof ICONS] ||
            ICONS[String(wish) as keyof typeof ICONS]}
        </Button>
      </PopoverTrigger>
      <Hint />
    </Popover>
  );
};

export { Remote };
