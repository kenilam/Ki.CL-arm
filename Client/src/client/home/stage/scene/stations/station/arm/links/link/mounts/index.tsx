import React from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor } from 'arm/model/description';

import { Mount } from './mount';

const Mounts: React.FunctionComponent<{ name: Sensor['link'] }> = ({
  name,
}) => {
  return arm.MODEL.sensors
    .filter(({ link }) => {
      return link === name;
    })
    .map(({ id }) => {
      return <Mount id={id} key={id} />;
    });
};

export { Mounts };
