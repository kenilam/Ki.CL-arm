import { type Arm, say } from 'arm/controller/state';

const hold = (arm: Arm) => {
  if (arm.state !== 'running') {
    return;
  }

  arm.state = 'held';
  arm.cause = 'command';
  say(arm, {
    type: 'held',
    arm: arm.id,
    cause: 'command',
    seen: [],
    holding: arm.holding,
  });
};

export { hold };
