import type { Machine } from 'arm/hub';

import { BUSY } from './constants';

// Why units stand by on our machines, over the reports of the seconds the cap dropped on (D213): every core busy, with how many units stand by, or else the arm whose thread was busiest.
const reason = ({
  machines,
  standing,
  units,
}: {
  machines: Machine[];
  standing: Set<string>;
  units: { arm: string }[][];
}) => {
  if (!machines.length) {
    return null;
  }

  const cpu =
    machines.reduce((sum, { cpu }) => {
      return sum + cpu;
    }, 0) / machines.length;

  if (cpu >= BUSY) {
    return {
      kind: 'cores' as const,
      count: units.filter((unit) => {
        return unit.some(({ arm }) => {
          return standing.has(arm);
        });
      }).length,
    };
  }

  const busy = machines
    .flatMap(({ arms }) => {
      return arms;
    })
    .reduce((totals, { arm, busy }) => {
      return totals.set(arm, (totals.get(arm) ?? 0) + busy);
    }, new Map<string, number>());
  const [busiest] = [...busy].sort(([, one], [, other]) => {
    return other - one;
  });

  return busiest ? { kind: 'slow' as const, arm: busiest[0] } : null;
};

export { reason };
