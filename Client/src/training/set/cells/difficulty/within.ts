import type { Cell, Difficulty } from 'arm/training/set/cells/types';

/** The bodies standing in the copy of `world`, by kind, the goal's case left out (D311, D315); the other arms' cases are counted from the records once the cell has them all. */
const within = ({
  world,
  goal,
}: Pick<Cell, 'world' | 'goal'>): Difficulty['within'] => {
  const shaped = (shape: keyof Difficulty['within']) => {
    return world.obstacles.filter((one) => {
      return one.shape === shape;
    }).length;
  };

  return {
    cases: world.cases.filter(({ id }) => {
      return id !== goal.case;
    }).length,
    pallets: world.pallets.length,
    belts: world.belts.length,
    others: 0,
    block: shaped('block'),
    post: shaped('post'),
    wall: shaped('wall'),
    cone: shaped('cone'),
  };
};

export { within };
