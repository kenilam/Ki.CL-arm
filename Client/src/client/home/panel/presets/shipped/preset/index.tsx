import React from 'react';

import { Card, CardTitle, Layout } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Shipped } from 'arm/client/home/context/setup-context/presets';

import {
  Origin,
  Play,
  Summary,
  usePlaying,
} from 'arm/client/home/panel/presets/context';

const Preset: React.FunctionComponent<{ id: Shipped }> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { playing } = usePlaying({ id });

  return (
    <Card
      header={
        <>
          <CardTitle is='span'>{t('preset', { context: id })}</CardTitle>
          <Layout gap='narrow'>
            <aside>
              <Origin id={id} />
              <Play id={id} />
            </aside>
          </Layout>
        </>
      }
      is='li'
      level={playing ? 'confirm' : undefined}
    >
      <Summary id={id} />
    </Card>
  );
};

export { Preset };
