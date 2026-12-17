import type { World } from 'arm/physics';

import { grip, place, release } from './hand';
import { hold } from './hold';
import { ramp } from './ramp';
import type { Command, Handlers, Note } from './types';

const HANDLERS: Handlers = { place, ramp, hold, grip, release };

const run = ({ world, commands }: { world: World; commands: Command[] }) => {
  return Object.fromEntries(
    commands.flatMap((command) => {
      const handle = HANDLERS[command.do] as (
        world: World,
        command: Command
      ) => [string, Note][];

      return handle(world, command);
    })
  );
};

export { run };
export type { Command };
