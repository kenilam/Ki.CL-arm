import React from 'react';

import { SheetFooter } from 'design/components';

import { Pile } from './pile';
import { Proceed } from './proceed';
import { Save } from './save';
import { Shapes } from './shapes';

const Manual: React.FunctionComponent = () => {
  return (
    <>
      <Shapes />
      <Pile />

      {/* Full width each, the footer's row shares them out in equal halves. */}
      <SheetFooter>
        <Save />
        <Proceed />
      </SheetFooter>
    </>
  );
};

export { Manual };
