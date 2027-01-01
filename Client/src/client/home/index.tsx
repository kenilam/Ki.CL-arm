import React, { Suspense } from 'react';

import { Route } from 'design/router';

import { Spinner } from 'design/components';

const Contents = React.lazy(async () => {
  const { Contents } = await import('./contents');

  return { default: Contents };
});

const floor = (
  <Route
    path=':id?'
    element={
      <Suspense fallback={<Spinner />}>
        <Contents />
      </Suspense>
    }
  />
);

// The AI floor, its arms moved by the run the address names, is only the dev server's until a policy passes the gate (D370).
const Home = (
  <>
    {import.meta.env.DEV ? <Route path='ai/:run'>{floor}</Route> : null}
    {floor}
  </>
);

export { Home };
