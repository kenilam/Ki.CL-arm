import React, { useId } from 'react';

import { Heading, Layout, List } from 'design/components';

import { useTranslation } from 'design/hooks';

import { Layers } from './layers';
import { SecondStack } from './second-stack';
import { Seed } from './seed';

const Pile: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const id = useId();

  return (
    <Layout gap='narrow'>
      <section aria-labelledby={id}>
        <Heading dense id={id} is='h2' lookLike='h5'>
          {t('title', { context: 'cases' })}
        </Heading>

        <List gap='narrow'>
          <Layers />
          <Seed />
          <SecondStack />
        </List>
      </section>
    </Layout>
  );
};

export { Pile };
