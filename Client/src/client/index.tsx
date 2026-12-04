import React from 'react';

import { Navigate, Route, Routes } from 'design/router';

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
