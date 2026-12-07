import type { Command } from 'arm/protocol';
import type { Arm } from 'arm/controller/state';

import { hold } from './hold';
import { load } from './load';
import { open } from './open';
import { reset } from './reset';
import { resume } from './resume';
import { seed } from './seed';
import { stop } from './stop';

type Commands = { [K in Command['type']]: Extract<Command, { type: K }> };

type Handlers = {
  [K in keyof Commands]: (arm: Arm, received: Commands[K]) => void;
};

const HANDLERS: Handlers = {
  load: (arm, { plan }) => {
    return load(arm, plan);
  },
  hold,
  resume,
  stop,
  reset,
  open,
  seed,
};

const command = <K extends keyof Commands>(
  arm: Arm,
  received: Commands[K] & { type: K }
) => {
  if (received.arm !== arm.id) {
    return;
  }

  return HANDLERS[received.type](arm, received);
};

export { command };
