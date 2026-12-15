import React from 'react';

import classNames from 'classnames';

import { CLASS_NAME } from 'arm/constants';
import { Canvas } from 'arm/three';

import { Contents } from './contents';
import { PreviewProvider } from './context';
import { Rooms } from './rooms';

import './styles.scss';

// The One pallet preset, drawn still, for the pages that list the experiment, fitted beside the rooms the page keeps for what it draws over it.
const Preview: React.FunctionComponent = () => {
  return (
    <div
      className={classNames(
        `${CLASS_NAME}__preview`,
        'kicl-inset-0',
        'kicl-position-absolute'
      )}
    >
      <PreviewProvider>
        <Rooms />
        <Canvas
          dpr={[1, 2]}
          frameloop='demand'
          gl={{ antialias: true, alpha: true }}
          shadows='variance'
        >
          <Contents />
        </Canvas>
      </PreviewProvider>
    </div>
  );
};

export { Preview };
