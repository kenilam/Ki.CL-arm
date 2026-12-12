import React from 'react';

import classNames from 'classnames';

import { List } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { GROUPS } from 'arm/client/home/panel/obstacles/add/shapes/groups';

import { Shape } from './shape';

import './styles.scss';

const Tiles: React.FunctionComponent<{ name: keyof typeof GROUPS }> = ({
  name,
}) => {
  return (
    <List
      alignItems='start'
      autoFlow='column'
      className={classNames(
        `${CLASS_NAME}__shapes`,
        'kicl-overflow-x-auto',
        'kicl-padding-narrower'
      )}
      gap='narrow'
    >
      {GROUPS[name].map((shape) => {
        return <Shape key={shape} name={shape} />;
      })}
    </List>
  );
};

export { Tiles };
