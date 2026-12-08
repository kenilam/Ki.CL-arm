import React from 'react';

import type { Subject as Spec } from 'arm/client/home/context';

import { Arm } from './arm';
import { Belt } from './belt';
import { Pallet, PileProvider } from './pallet';

type Kinds = { [K in Spec['kind']]: Extract<Spec, { kind: K }> };

type Variants = {
  [K in keyof Kinds]: (subject: Kinds[K]) => React.ReactElement;
};

const VARIANTS: Variants = {
  arm: () => {
    return <Arm />;
  },
  belt: ({ length }) => {
    return <Belt length={length} />;
  },
  pallet: ({ count, id }) => {
    return (
      <PileProvider count={count} id={id}>
        <Pallet />
      </PileProvider>
    );
  },
};

const drawn = <K extends keyof Kinds>(subject: Kinds[K] & { kind: K }) => {
  return VARIANTS[subject.kind](subject);
};

const Subject: React.FunctionComponent<{ subject: Spec }> = ({ subject }) => {
  return drawn(subject);
};

export { Subject };
