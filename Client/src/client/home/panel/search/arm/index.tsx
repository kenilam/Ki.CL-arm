import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';
import { useNames } from 'arm/client/home/panel/names';

// An arm followed, by its name today; one that's gone shows nothing, as its lines don't (D141).
const Arm: React.FunctionComponent<{ arm: string }> = ({ arm }) => {
  const { t } = useTranslation('arm');
  const { unfollow } = useHomeContext();
  const name = useNames(t).arm(arm);

  return name ? (
    <Badge
      aria-label={t('log_unfollow', { name })}
      is='button'
      onClick={() => {
        unfollow(arm);
      }}
      size='small'
      type='button'
      variant='secondary'
    >
      {name}
      <Tb.TbX aria-hidden />
    </Badge>
  ) : null;
};

export { Arm };
