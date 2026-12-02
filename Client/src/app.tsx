import React from 'react';

// API
import { Provider } from 'api/client';

// Routes
import { Route, Router } from 'design/router';

// Hooks
import { useResponsive } from 'design/hooks';

// Experiment
import { Arm } from 'arm/client';

import { Header } from './header';
import { Session } from './session';

const App: React.FunctionComponent = () => {
  useResponsive();

  return (
    <Session>
      <Provider>
        <Header />
        <Router>
          <Route path='/*' element={<Arm />} />
        </Router>
      </Provider>
    </Session>
  );
};

export { App };
