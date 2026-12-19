import { NUMBERS, rays } from 'arm/policy';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

type Input = Parameters<typeof rays>[0];

/** The rays' cases (D278): the sensors' distances and the heights of `CASES.rays` samples drawn at random, and one where no ray meets anything. A division has no bars. */
const part: Part<Input, ReturnType<typeof rays>> = {
  count: CASES.rays,
  candidates: (samples) => {
    const drawn = samples
      .map((sample) => {
        return { sample, order: Math.random() };
      })
      .toSorted((first, second) => {
        return first.order - second.order;
      })
      .slice(0, CASES.rays)
      .map(({ sample: { reading } }) => {
        return {
          sensors: reading.sensors.map(({ distances }) => {
            return { distances };
          }),
          heights: reading.heights,
        };
      });
    const [{ sensors, heights }] = drawn;

    return [
      ...drawn.map((input) => {
        return { name: 'sampled', input };
      }),
      {
        name: 'nothing',
        input: {
          sensors: sensors.map(({ distances }) => {
            return {
              distances: distances.map(() => {
                return NUMBERS.observation.range;
              }),
            };
          }),
          heights: heights.map(() => {
            return 0;
          }),
        },
      },
    ];
  },
  bars: () => {
    return {};
  },
  output: rays,
};

export { part };
