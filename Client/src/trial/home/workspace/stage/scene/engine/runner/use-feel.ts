import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

import { collides } from 'arm/trial/home/workspace/context';

const FEEL = 0.01;

/**
 * An obstacle neither the overhead camera nor the sensors saw, the arm feels
 * as it touches it, as a torque sensor would, and knows from then on.
 */
const useFeel = () => {
  const { conductor, joints, known, learn, note, obstacles } =
    useEngineContext();

  return () => {
    const held = conductor.state.holding?.own;
    const felt = obstacles.current.filter((solid) => {
      return (
        !known.current.has(solid.id) &&
        collides(
          joints.current,
          held && {
            size: held.size,
            yaw: 0,
            offset: { x: 0, y: -held.size[1] / 2, z: 0 },
          },
          [solid],
          FEEL
        )
      );
    });

    if (felt.length) {
      learn(
        felt.map(({ id }) => {
          return id;
        })
      );
      note(
        {
          context: 'felt',
          values: {
            ids: felt
              .map(({ id }) => {
                return id;
              })
              .join(', '),
          },
        },
        'warning'
      );
    }

    return felt;
  };
};

export { useFeel };
