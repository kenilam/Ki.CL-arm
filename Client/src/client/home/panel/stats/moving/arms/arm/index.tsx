import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import { numbers, type Readout, useHomeContext } from 'arm/client/home/context';
import { useReadout } from 'arm/client/home/use-readout';

const LEVELS = {
  working: 'confirm',
  paused: 'neutral',
  held: 'info',
  standby: 'neutral',
  alarm: 'error',
} as const;

const Arm: React.FunctionComponent<{
  arm: NonNullable<Readout['floor']>['arms'][number];
}> = ({ arm }) => {
  const { t } = useTranslation('arm');
  const home = useHomeContext();
  const { format } = useReadout();
  const named = numbers(home).arm(arm.arm);

  return (
    <tr>
      <th scope='row'>
        {named ? t(named.key, { number: named.number }) : null}
      </th>
      <td className='kicl-font-family-mono'>{format.duration(arm.took)}</td>
      <td className='kicl-font-family-mono'>{format.memory(arm.heap)}</td>
      <td>
        <Badge level={LEVELS[arm.state]} size='small' variant='secondary'>
          {t('stats_state', { context: arm.state })}
        </Badge>
      </td>
    </tr>
  );
};

export { Arm };
