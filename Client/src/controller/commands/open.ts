import type { Command } from 'arm/protocol';
import type { Arm } from 'arm/controller/state';

const open = (arm: Arm, received: Extract<Command, { type: 'open' }>) => {
  arm.opened.add(received.gate);
};

export { open };
