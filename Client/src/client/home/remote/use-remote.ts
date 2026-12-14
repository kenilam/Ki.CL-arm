import type { ButtonProps } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

// The button holds the visitor's wish and is held still only while the floor crosses, or while no floor is free to turn it on (D211), through `aria-disabled` rather than `disabled`, so it keeps the focus after a toggle; the count is for the hint while it's off, since a visitor with remote mode on has a floor already, and what's under way takes the icon's place and the count's in the hint (D219).
const useRemote = () => {
  const { t } = useTranslation('arm');
  const { remote } = useHomeContext();
  const { capacity, side, wish } = remote;
  const full = capacity?.free === 0;
  const held = side.on === 'moving' || (full && !wish);
  const waiting =
    wish && side.on !== 'remote' ? ('remote_starting' as const) : null;

  return {
    button: {
      'aria-disabled': held,
      'aria-pressed': wish,
      onClick: held
        ? undefined
        : { true: remote.turnOff, false: remote.turnOn }[
            String(wish) as 'true' | 'false'
          ],
    } satisfies Pick<ButtonProps, 'aria-disabled' | 'aria-pressed' | 'onClick'>,
    count:
      capacity && !wish
        ? t(full ? 'remote_none_free' : 'remote_free', {
            ...capacity,
            count: capacity.free,
          })
        : null,
    status: side.on === 'moving' ? ('remote_moving' as const) : waiting,
    wish,
  };
};

export { useRemote };
