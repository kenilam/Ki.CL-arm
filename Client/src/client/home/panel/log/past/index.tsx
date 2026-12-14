import React from 'react';

import { Heading, Layout } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useLines } from 'arm/client/home/panel/log/use-lines';

import { Run } from './run';

const Past: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { past } = useLines();

  return past.length ? (
    <Layout gap='narrow'>
      <section>
        <Heading is='h2' lookLike='h6'>
          {t('run_past')}
        </Heading>
        {past.map(({ id }) => {
          return <Run id={id} key={id} />;
        })}
      </section>
    </Layout>
  ) : null;
};

export { Past };
