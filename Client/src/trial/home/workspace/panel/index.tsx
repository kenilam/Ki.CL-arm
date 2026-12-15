import React from 'react';

import { Sheet } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { Confirm } from './confirm';
import { Log } from './log';
import { Manual } from './manual';
import { Presets } from './presets';
import { Tabs } from './tabs';

import { CLASS_NAME, PANEL } from 'arm/trial/home/workspace/constants';

const CONTENTS = {
  log: <Log />,
  manual: <Manual />,
  preset: <Presets />,
};

const Panel: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { open, setOpen, tab } = useWorkspaceContext();

  return (
    <Sheet
      aria-label={t('setup')}
      className={`${CLASS_NAME}__panel`}
      defaultOpen={open}
      header={<Tabs />}
      id={PANEL}
      onOpenChange={setOpen}
    >
      {CONTENTS[tab]}

      <Confirm />
    </Sheet>
  );
};

export { Panel };
