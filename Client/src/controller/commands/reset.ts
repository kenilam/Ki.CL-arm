import { type Arm, say } from 'arm/controller/state';

const reset = (arm: Arm) => {
  if (arm.state !== 'stopped') {
    return;
  }

  arm.state = 'idle';
  say(arm, { type: 'reset', arm: arm.id });
};

export { reset };
