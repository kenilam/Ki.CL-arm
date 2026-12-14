import * as Tb from 'react-icons/tb';

import type { ButtonProps } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

const LOOKS = {
  playing: { label: 'floor_pause', icon: <Tb.TbPlayerPause aria-hidden /> },
  paused: { label: 'floor_play', icon: <Tb.TbPlayerPlay aria-hidden /> },
} as const;

// The floor's play button, in the frame's corner while the panel is closed and in the panel's header while it's open: it pauses the floor while it plays, and plays it while it's paused (D174).
const usePlayButton = () => {
  const { t } = useTranslation('arm');
  const { pause, play, playing } = useHomeContext();
  const now = playing ? 'playing' : 'paused';

  return {
    'aria-label': t(LOOKS[now].label),
    children: LOOKS[now].icon,
    onClick: { playing: pause, paused: play }[
      now
    ] satisfies ButtonProps['onClick'],
  };
};

export { usePlayButton };
