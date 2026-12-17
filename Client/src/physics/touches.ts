import { contacts } from './contacts';
import type { World } from './types';

/** What the carried case may touch while it's taken or set down: what it leaves or comes down on. */
const PILE = ['pile', 'goal'];

/** What the arm meets that its stop names, a person walking as an obstacle. */
const MET = ['obstacle', 'walker', ...PILE];

/**
 * What the arm, or the case it carries, touches that it shouldn't (D173):
 * each contact by what it touches, with the obstacle that is, if any. The pad may touch the case it carries and `target`, the case it
 * takes or sets down, whether the world has it as a body of its own or
 * shows it on a spare once another world holds it (D178). With a target, the carried case may touch the pile it
 * leaves or comes down on: cases, pallets and belts, never an obstacle. Cases
 * resting on each other and on what stands round them are none of the arm's
 * business.
 */
const touches = ({
  world,
  target,
}: {
  world: World;
  target: string | null;
}) => {
  const forbidden = contacts({ world, goal: target }).filter((pair) => {
    const kinds = pair.map(({ side }) => {
      return side.kind;
    });

    if (
      !kinds.some((each) => {
        return each === 'pad' || each === 'arm' || each === 'carried';
      })
    ) {
      return false;
    }

    if (
      kinds.includes('pad') &&
      (kinds.includes('carried') || kinds.includes('goal'))
    ) {
      return false;
    }

    return !(
      target !== null &&
      kinds.includes('carried') &&
      kinds.some((each) => {
        return PILE.includes(each);
      })
    );
  });

  return forbidden.map((pair) => {
    const { geom: touched, side } =
      pair.find(({ side: { kind } }) => {
        return MET.includes(kind);
      }) ?? pair[1];

    return {
      touched,
      obstacle: 'id' in side ? side.id : null,
    };
  });
};

export { touches };
