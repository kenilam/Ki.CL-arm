import React from 'react';

import { Mount } from './mount';

import { SENSORS, type Sensor } from 'arm/trial/home/workspace/context';

type Props = Pick<Sensor, 'link'>;

const Mounts: React.FunctionComponent<Props> = ({ link }) => {
  return (
    <>
      {SENSORS.filter((sensor) => {
        return sensor.link === link;
      }).map(({ id }) => {
        return <Mount id={id} key={id} />;
      })}
    </>
  );
};

export { Mounts };
