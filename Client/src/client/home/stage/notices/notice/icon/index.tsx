import React from 'react';

import * as Tb from 'react-icons/tb';

import type { Line } from 'arm/client/home/context';

// The level's colour on the icon alone: the badge is neutral and solid, since a tinted one lets the floor show through its words.
const LEVELS = {
  confirm: <Tb.TbCircleCheck aria-hidden className='kicl-color-confirm' />,
  error: <Tb.TbAlertCircle aria-hidden className='kicl-color-error' />,
  info: <Tb.TbInfoCircle aria-hidden className='kicl-color-info' />,
  warning: <Tb.TbAlertOctagon aria-hidden className='kicl-color-warning' />,
};

const Icon: React.FunctionComponent<Pick<Line, 'level'>> = ({ level }) => {
  return LEVELS[level];
};

export { Icon };
