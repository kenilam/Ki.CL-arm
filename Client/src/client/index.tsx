import React from 'react';

// Routes
import { Navigate, Route, Routes } from 'design/router';

// Partials
import { Home } from './home';

const Arm: React.FunctionComponent = () => {
  return (
    <Routes>
      {Home}
      <Route path='*' element={<Navigate replace to='..' />} />
    </Routes>
  );
};

export { Arm };
