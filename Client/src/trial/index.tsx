import React, { Suspense } from 'react';

import { Route } from 'design/router';

import { Spinner } from 'design/components';

const Contents = React.lazy(async () => {
  const { Contents } = await import('./home/contents');

  return { default: Contents };
});

const Trial = (
  <Route
    path='trial'
    element={
      <Suspense fallback={<Spinner />}>
        <Contents />
      </Suspense>
    }
  />
);

export { Trial };
