import type { Solids } from 'arm/protocol';
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';
import { NUMBERS } from 'arm/policy';

import { type Case, outputs } from './cases';
import { cut } from './cut';
import { floor } from './floor';
import { inventory } from './inventory';
import { motors } from './motors';
import { named } from './named';
import { pick } from './pick';
import { rays } from './rays';
import { run, type Command } from './run';
import { fresh, scene } from './scene';
import { type Cell, replayed } from './set';

const ran = ({ solids, commands }: { solids: Solids; commands: Command[] }) => {
  const world = fresh({ solids });
  const notes = run({ world, commands });

  physics.free(world);

  return { commands, notes };
};

/** Everything `make reference` writes into `training/arm`, the committed `cases` with the engine's outputs for them written again (D269), and the committed reference `cells` with what the engine's world did with them (D306). */
const write = ({
  cases,
  cells,
}: {
  cases: Record<string, Case<never, never>[]>;
  cells: Cell[];
}) => {
  const whole = floor();
  const full = scene({
    solids: whole.solids,
    spares: whole.spares.length,
    walkers: whole.walkers.length,
  });
  const solids = cut(whole.solids);
  const small = scene({ solids });
  const reference = {
    tick: TICK,
    small: {
      file: 'small.xml',
      qpos: small.qpos,
      ...named({ solids, world: small.world }),
      inventory: inventory(small.world),
      motors: motors().map(({ name, commands }) => {
        return { name, ...ran({ solids, commands }) };
      }),
      grip: [true, false].map((payload) => {
        return {
          payload,
          ...ran({ solids, commands: pick({ world: small.world, payload }) }),
        };
      }),
      rays: rays({ solids, world: small.world }),
    },
    full: { file: 'full.xml', inventory: inventory(full.world) },
  };

  physics.free(small.world);
  physics.free(full.world);

  return {
    'small.xml': small.xml,
    'full.xml': full.xml,
    'reference.json': `${JSON.stringify(reference, null, 2)}\n`,
    'numbers.json': `${JSON.stringify(NUMBERS, null, 2)}\n`,
    ...replayed(cells),
    ...outputs(cases),
  };
};

export { write };
