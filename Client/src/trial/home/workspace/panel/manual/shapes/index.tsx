import React, { useId } from 'react';

import { Heading, Layout, List, Text } from 'design/components';

import { useTranslation } from 'design/hooks';

import { Shape } from './shape';

import { NAMES } from './constants';

const Shapes: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const id = useId();

  return (
    <Layout gap='narrow'>
      <section aria-labelledby={id}>
        <Heading dense id={id} is='h2' lookLike='h5'>
          {t('title', { context: 'obstacles' })}
        </Heading>
        <Text className='kicl-color-grey-700' is='p'>
          {t('hint')}
        </Text>

        <List gap='narrower'>
          {NAMES.map((shape) => {
            return <Shape key={shape} shape={shape} />;
          })}
        </List>
      </section>
    </Layout>
  );
};

export { Shapes };
