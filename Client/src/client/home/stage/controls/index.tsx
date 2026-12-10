import React from 'react';

import classNames from 'classnames';

import { Menu } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { Open } from './open';
import { Play } from './play';

import './styles.scss';

// In the frame's top corner, which the panel covers while it's open; its header has the play button then (D174).
const Controls: React.FunctionComponent = () => {
  return (
    <Menu
      autoFlow='column'
      className={classNames(
        `${CLASS_NAME}__controls`,
        'kicl-position-absolute',
        'kicl-inset-block-start',
        'kicl-inset-inline-end'
      )}
      gap='narrow'
    >
      <Play />
      <Open />
    </Menu>
  );
};

export { Controls };
