import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { TABS, useHomeContext } from 'arm/client/home/context';
import { autofocus } from 'arm/client/home/panel/header/autofocus';

const ICONS = {
  preset: <Tb.TbLayoutDashboard aria-hidden />,
  stations: <Tb.TbRobotFace aria-hidden />,
  obstacles: <Tb.TbCube aria-hidden />,
};

// A tab's button, its name in its hint, filled while its tab shows. It shows that tab in the panel, in place of the log or the readout (D186).
const Tab: React.FunctionComponent<{ tab: (typeof TABS)[number] }> = ({
  tab,
}) => {
  const { t } = useTranslation('arm');
  const { pane, setPane, setTab, tab: shown } = useHomeContext();
  const pressed = !pane && shown === tab;

  return (
    <Button
      aria-label={t('tab', { context: tab })}
      aria-pressed={pressed}
      block
      onClick={() => {
        setPane(null);
        setTab(tab);
      }}
      ref={autofocus({ pressed })}
      size='small'
      variant={pressed ? 'primary' : 'secondary'}
    >
      {ICONS[tab]}
    </Button>
  );
};

export { Tab };
