import React from 'react';

import { Navigate, Route, Routes } from 'design/router';

import { Trial } from 'arm/trial';

import { Home } from './home';

const Arm: React.FunctionComponent = () => {
  return (
    <Routes>
      {Trial}
      {Home}
      <Route path='*' element={<Navigate replace to='..' />} />
    </Routes>
  );
};

export { Arm };
