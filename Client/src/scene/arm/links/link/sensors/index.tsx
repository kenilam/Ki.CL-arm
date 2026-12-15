import React from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor as Spec } from 'arm/model/description';

import { Sensor } from './sensor';

const Sensors: React.FunctionComponent<{ name: Spec['link'] }> = ({ name }) => {
  return arm.MODEL.sensors
    .filter(({ link }) => {
      return link === name;
    })
    .map(({ id }) => {
      return <Sensor id={id} key={id} />;
    });
};

export { Sensors };
