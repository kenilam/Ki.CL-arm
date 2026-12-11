import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';
import { autofocus } from 'arm/client/home/panel/header/autofocus';

// Shows the performance readout in the tab's place while it's pressed, as the log's button does (D186).
const Stats: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { pane, setPane } = useHomeContext();
  const pressed = pane === 'stats';

  return (
    <Button
      aria-label={t('stats_label')}
      aria-pressed={pressed}
      block
      onClick={() => {
        setPane(pressed ? null : 'stats');
      }}
      ref={autofocus({ pressed })}
      size='small'
      variant={pressed ? 'primary' : 'secondary'}
    >
      <Tb.TbChartDots aria-hidden />
    </Button>
  );
};

export { Stats };
