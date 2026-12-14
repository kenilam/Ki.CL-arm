import React from 'react';

import classNames from 'classnames';

import { Card, Heading, Layout, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Lines } from 'arm/client/home/panel/log/lines';
import { useLines } from 'arm/client/home/panel/log/use-lines';

const Current: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { filtered, lines } = useLines();

  return (
    <Layout gap='narrow'>
      <section>
        {lines.length ? (
          <>
            <Heading is='h2' lookLike='h6'>
              {t('run_current')}
            </Heading>
            <Card is='section' variant='secondary'>
              <Lines lines={lines} />
            </Card>
          </>
        ) : (
          <Card is='section' level='warning' variant='secondary'>
            <Text
              className={classNames(
                'kicl-color-grey',
                'kicl-text-align-center'
              )}
              is='p'
            >
              {t('log', { context: filtered ? 'unmatched' : 'empty' })}
            </Text>
          </Card>
        )}
      </section>
    </Layout>
  );
};

export { Current };
