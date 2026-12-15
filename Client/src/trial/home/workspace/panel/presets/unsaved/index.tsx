import React from 'react';

import { Animation, Layout, SheetFooter } from 'design/components';

import { Form } from './form';
import { useChanged } from './use-changed';

const Unsaved: React.FunctionComponent = () => {
  const changed = useChanged();

  if (!changed) {
    return null;
  }

  return (
    <Animation property='slide-from-bottom'>
      <SheetFooter is='footer'>
        <Layout
          alignItems='center'
          autoFlow='column'
          frames='1fr--max-content'
          gap='narrow'
        >
          <Form />
        </Layout>
      </SheetFooter>
    </Animation>
  );
};

export { Unsaved };
