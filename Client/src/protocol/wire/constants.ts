import type { Ease } from 'arm/protocol/plan';
import type { State } from 'arm/protocol/reports';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import type { Cause } from './types';

const EASE: Record<Ease, Pb.Ease> = {
  arrive: Pb.Ease.ARRIVE,
  leave: Pb.Ease.LEAVE,
  swing: Pb.Ease.SWING,
};

const STATE: Record<State, Pb.State> = {
  idle: Pb.State.IDLE,
  running: Pb.State.RUNNING,
  held: Pb.State.HELD,
  stopped: Pb.State.STOPPED,
};

const CAUSE: Record<Cause, Pb.Cause> = {
  command: Pb.Cause.COMMAND,
  sensor: Pb.Cause.SENSOR,
};

export { CAUSE, EASE, STATE };
