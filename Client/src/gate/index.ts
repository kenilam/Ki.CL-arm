import { floor, type Preset, randomSet } from 'arm/presets';
import { random } from 'arm/pile/random';
import type { Network } from 'arm/policy';

import { compare } from './compare';
import { PLAY } from './constants';
import { play } from './play';
import type { Counts } from './types';

/**
 * The gate new weights pass (D265, D375): `preset` played on rules and by
 * `network`, each seed the same cases queued for both and the same floor
 * time, then the two compared. `played` hears of each seed as it ends.
 */
const gate = ({
  preset,
  network,
  played,
}: {
  preset: Preset;
  network: Network;
  played: (seed: number, counts: { rules: Counts; policy: Counts }) => void;
}) => {
  const all = PLAY.seeds.map((seed) => {
    const made = () => {
      return floor({ preset, pick: randomSet(random(seed)) });
    };
    const rules = play({ floor: made() });
    const policy = play({ floor: made(), network, seconds: rules.seconds });

    played(seed, { rules, policy });

    return { rules, policy };
  });

  return compare({
    rules: all.map(({ rules }) => {
      return rules;
    }),
    policy: all.map(({ policy }) => {
      return policy;
    }),
  });
};

export { gate };
export { FLOORS } from './constants';
