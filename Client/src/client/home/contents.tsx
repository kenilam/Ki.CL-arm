import React from 'react';

// Libraries
import classNames from 'classnames';

// Components
import { Heading, Layout } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Partials
import { Back } from 'arm/client/back';

const Contents: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Layout>
      <main
        className={classNames(
          'kicl-padding-block-frame',
          'kicl-padding-inline-frame'
        )}
      >
        <Back />
        <Heading dense is='h1' lookLike='display'>
          {t('experiment')}
        </Heading>
      </main>
    </Layout>
  );
};

export { Contents };
