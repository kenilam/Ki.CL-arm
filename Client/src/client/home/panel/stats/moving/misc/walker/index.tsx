import React from 'react';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Readout } from 'arm/client/home/context';
import { useReadout } from 'arm/client/home/use-readout';

import { useNames } from 'arm/client/home/panel/names';

const LEVELS = {
  walking: 'confirm',
  waiting: 'neutral',
  holding: 'info',
  walled: 'warning',
} as const;

// A walker's steps over the last second: the time they took and the ways it searched for.
const Walker: React.FunctionComponent<{
  walker: NonNullable<Readout['floor']>['walkers'][number];
}> = ({ walker }) => {
  const { t } = useTranslation('arm');
  const { format } = useReadout();
  const names = useNames(t);

  return (
    <tr>
      <th scope='row'>
        {names.obstacle({ id: walker.walker, shape: 'walker' })}
      </th>
      <td className='kicl-font-family-mono'>{format.duration(walker.took)}</td>
      <td className='kicl-font-family-mono'>{format.count(walker.searches)}</td>
      <td>
        <Badge level={LEVELS[walker.state]} size='small' variant='secondary'>
          {t('stats_walker_state', { context: walker.state })}
        </Badge>
      </td>
    </tr>
  );
};

export { Walker };
