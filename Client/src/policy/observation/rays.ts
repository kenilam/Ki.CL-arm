import { NUMBERS } from 'arm/policy/numbers';
import type { Reading } from 'arm/policy/reading';

/** The sensors' distances over their range, then the heights over the pad's highest reach hand down (D268, D272, D278): 200 and about 1,730 numbers for the `arm` model, the end of the list. */
const rays = ({
  sensors,
  heights,
}: {
  sensors: Pick<Reading['sensors'][number], 'distances'>[];
  heights: Reading['heights'];
}) => {
  return [
    ...sensors.flatMap(({ distances }) => {
      return distances.map((distance) => {
        return distance / NUMBERS.observation.range;
      });
    }),
    ...heights.map((height) => {
      return height / NUMBERS.heights.scale;
    }),
  ];
};

export { rays };
