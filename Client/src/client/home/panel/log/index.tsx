import React from 'react';

import { Layout, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Lines } from './lines';
import { Run } from './run';
import { useLog } from './use-log';

// The playing run's lines, then each past run folded below them (D143).
const Log: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { filtered, lines, past } = useLog();

  return (
    <Layout gap='normal'>
      <div>
        {lines.length ? (
          <Lines lines={lines} />
        ) : (
          <Text className='kicl-color-grey' is='p'>
            {t('log', { context: filtered ? 'unmatched' : 'empty' })}
          </Text>
        )}
        {past.map(({ id }) => {
          return <Run id={id} key={id} />;
        })}
      </div>
    </Layout>
  );
};

export { Log };
