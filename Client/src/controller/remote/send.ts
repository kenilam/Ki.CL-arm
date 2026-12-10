import type { Command } from 'arm/protocol';
import { encodeToArm } from 'arm/protocol/wire';

import { flush } from './flush';
import type { Dialled } from './types';

/** Queues `command` and sends what it can. */
const send = (wire: Dialled, command: Command) => {
  wire.commands.push(encodeToArm(command));
  flush(wire);
};

export { send };
