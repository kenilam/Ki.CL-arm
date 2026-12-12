import * as hex from 'arm/grid/hex';
import { CELL, GOALS } from 'arm/walker/constants';
import * as grids from 'arm/walker/grid';
import * as random from 'arm/walker/random';
import type { Tick } from 'arm/walker/types';

const pick = ({
  walker,
  grid,
  sight,
  cost,
}: Omit<Tick, 'dt'> & { cost: Float64Array }) => {
  const arms = sight.room.stations
    .filter((station) => {
      return !sight.closed.has(hex.index(station.hex));
    })
    .map((station) => {
      return hex.centre(station.hex);
    });
  const pools = {
    near: [] as number[],
    around: [] as number[],
    any: [] as number[],
  };

  cost.forEach((value, cell) => {
    if (!Number.isFinite(value) || value * CELL < GOALS.leg) {
      return;
    }

    const at = grids.centre({ grid, cell });
    let nearest = Infinity;

    for (const base of arms) {
      nearest = Math.min(nearest, Math.hypot(at.x - base.x, at.z - base.z));
    }

    pools.any.push(cell);

    if (nearest <= GOALS.around) {
      pools.around.push(cell);
    }

    if (nearest <= GOALS.reach) {
      pools.near.push(cell);
    }
  });

  const near = random.draw(walker) < GOALS.near;
  const pool =
    [near ? pools.near : [], pools.around, pools.any].find((one) => {
      return one.length;
    }) ?? [];

  return pool.length ? pool[Math.floor(random.draw(walker) * pool.length)] : -1;
};

export { pick };
