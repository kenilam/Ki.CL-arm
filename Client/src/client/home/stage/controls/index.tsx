import React from 'react';

import classNames from 'classnames';

import { Menu } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import * as Versions from 'arm/versions';

import { useHomeContext } from 'arm/client/home/context';
import { Remote } from 'arm/client/home/remote';

import { Open } from './open';
import { Play } from './play';
import { Stats } from './stats';

import './styles.scss';

// In the frame's top corner, which the panel covers while it's open; its header has the remote mode switch (D219) and the play button then (D174), and the performance readout's button in the pill's place (D186).
const Controls: React.FunctionComponent = () => {
  const { versionsRef } = useHomeContext();

  return (
    <>
      <Menu
        alignItems='center'
        autoFlow='column'
        className={classNames(
          `${CLASS_NAME}__controls`,
          'kicl-position-absolute',
          'kicl-inset-block-start',
          'kicl-inset-inline-end'
        )}
        gap='narrow'
      >
        <Remote place='corner' />
        <Stats />
        <Play />
        <Open />
      </Menu>
      <Versions.Rules ref={versionsRef} />
    </>
  );
};

export { Controls };
