import type { Obstacle } from 'arm/protocol';
import { centre } from 'arm/grid/hex';
import { create } from 'arm/hub';
import type { Saved } from 'arm/hub/state';
import { floor as lay, ONE_PALLET } from 'arm/presets';
import { local } from 'arm/station/local';

const [{ hex }] = ONE_PALLET.stations;

const put = ({ x, z }: { x: number; z: number }): Obstacle[] => {
  return [
    {
      id: 'cone',
      shape: 'cone',
      min: { x: x + 0.8, y: 0, z: z + 1.2 },
      max: { x: x + 1.2, y: 0.6, z: z + 1.6 },
    },
    {
      id: 'walker',
      shape: 'walker',
      min: { x: x - 0.25, y: 0, z: z + 1.75 },
      max: { x: x + 0.25, y: 1.75, z: z + 2.25 },
    },
  ];
};

const floor = () => {
  const { cells, lines, pallets } = lay({ preset: ONE_PALLET });
  const hub = create({ cells, lines, connect: local });
  const kept: Saved[] = [];

  cells.forEach(({ hex: one }) => {
    return hub.load(one);
  });
  pallets.forEach(hub.place);
  hub.block(put(centre(hex)), false);
  hub.tick(8);
  hub.save({
    worlds: true,
    saved: (saved) => {
      kept.push(saved);
    },
  });
  hub.close();

  const world = kept[0]?.stations.get(`${hex.q},${hex.r}`)?.thread.arm.world;

  if (!world) {
    throw new Error(`The arm at ${hex.q},${hex.r} saved no world`);
  }

  return world;
};

export { floor };
