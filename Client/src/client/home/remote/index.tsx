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

import { useHomeContext } from 'arm/client/home/context';

import { Hint } from './hint';
import { useRemote } from './use-remote';

const ICONS = {
  true: <Tb.TbCloudCheck aria-hidden />,
  false: <Tb.TbCloud aria-hidden />,
  remote_moving: <Spinner position='inline' />,
  remote_starting: <Spinner position='inline' />,
};

// How long the hint stays once it has shown by itself, in milliseconds (D235).
const SHOWN = 5000;

type Place = NonNullable<ReturnType<typeof useHomeContext>['remoteHint']>;

// Smaller among the header's buttons than in the frame's corner.
const SIZES = {
  corner: undefined,
  header: 'small',
} satisfies Record<Place, ButtonProps['size']>;

// The remote mode button, in the frame's corner while the panel is closed and first in the panel's header while it's open, as the play button is in both (D219). Its name is hidden in its content rather than given as `aria-label`, so the hint is this one, with the count and what's under way, and not the button's own. The one in sight shows its hint by itself for a while at the moments the home context picks (D235).
const Remote: React.FunctionComponent<{ place: Place }> = ({ place }) => {
  const { t } = useTranslation('arm');
  const { endRemoteHint, remoteHint } = useHomeContext();
  const { button, status, wish } = useRemote();

  return (
    <Popover
      inline
      onOpenChange={endRemoteHint}
      open={remoteHint === place ? SHOWN : false}
    >
      <PopoverTrigger asChild>
        <Button
          {...button}
          after={<span className='kicl-hidden'>{t('remote_label')}</span>}
          block
          level={wish ? 'confirm' : undefined}
          size={SIZES[place]}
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
