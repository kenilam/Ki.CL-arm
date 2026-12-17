import * as arm from 'arm/model/arm';
import { HOME } from 'arm/model/kinematics';
import type { Command } from 'arm/training/run';

import { SECONDS, STEP } from './constants';

const HOMED = arm.values(HOME);

const NAMES = ['yaw', 'shoulder', 'elbow', 'wrist', 'roll'];

const motors = () => {
  return NAMES.map((name, index): { name: string; commands: Command[] } => {
    return {
      name,
      commands: [
        { do: 'place', joints: HOMED },
        {
          do: 'ramp',
          joints: HOMED.map((value, joint) => {
            return joint === index ? value + STEP : value;
          }),
          seconds: 0,
        },
        { do: 'hold', seconds: SECONDS.step, note: name },
      ],
    };
  });
};

export { HOMED, motors };
