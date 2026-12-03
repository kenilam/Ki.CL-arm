import { encodeToArm, type ToArm } from 'arm/protocol/wire';

import { flush } from './flush';
import type { Dialled } from './types';

/** Queues `message`, a scene replacing the arm's last, and sends what it can. */
const send = (wire: Dialled, message: ToArm) => {
  const bytes = encodeToArm(message);

  if (message.type === 'scene') {
    wire.scenes.set(message.arm, bytes);
  } else {
    wire.commands.push(bytes);
  }

  flush(wire);
};

export { send };
