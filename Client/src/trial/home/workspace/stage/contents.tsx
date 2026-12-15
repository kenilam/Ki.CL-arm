import React from 'react';

import classNames from 'classnames';

import { Frame } from 'design/components';

import { Back } from 'arm/back';
import * as Versions from 'arm/versions';

import { Alert } from './alert';
import { Notice } from './notice';
import { Open } from './open';
import { Remove } from './remove';
import { Scene } from './scene';

import { CLASS_NAME } from 'arm/trial/home/workspace/constants';

const Contents: React.FunctionComponent = () => {
  return (
    <>
      <Frame>
        {/* The frame's own element: the canvas sizes itself to fill it, and the overlays sit over the canvas in its coordinates. */}
        <figure
          className={classNames(
            CLASS_NAME,
            // Dragging turns the view and pinching zooms it, so the page must not.
            'kicl-overscroll-behavior-none',
            'kicl-position-relative',
            'kicl-touch-action-none',
            'kicl-user-select-none'
          )}
        >
          <Scene />
          <Notice />
          <Remove />
          <Back />
          <Open />
          <Versions.Trial />
        </figure>
      </Frame>

      <Alert />
    </>
  );
};

export { Contents };
