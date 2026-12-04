import React, { Suspense } from 'react';

import { Route } from 'design/router';

import { Spinner } from 'design/components';

const Contents = React.lazy(async () => {
  const { Contents } = await import('./contents');

  return { default: Contents };
});

const Home = (
  <Route
    path=':id?'
    element={
      <Suspense fallback={<Spinner />}>
        <Contents />
      </Suspense>
    }
  />
);

export { Home };
