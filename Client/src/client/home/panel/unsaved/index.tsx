import React from 'react';

import { Layout } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Name } from './name';
import { Reset } from './reset';
import { Save } from './save';
import { useSubmit } from './use-submit';

const Unsaved: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { onSubmit } = useSubmit();

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content--max-content'
      gap='narrow'
    >
      <form
        aria-label={t('draft_label')}
        className='kicl-inline-size-full'
        onSubmit={onSubmit}
      >
        <Name />
        <Save />
        <Reset />
      </form>
    </Layout>
  );
};

export { Unsaved };
