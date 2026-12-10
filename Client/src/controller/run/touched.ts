import { type Arm, say } from 'arm/controller/state';

const touched = (arm: Arm) => {
  arm.state = 'held';
  arm.cause = 'contact';
  say(arm, { type: 'held', arm: arm.id, cause: 'sensor', seen: ['contact'] });
};

export { touched };
