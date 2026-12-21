import { limit } from 'arm/policy/limiter';
import type { Reading } from 'arm/policy/reading';
import { suction } from 'arm/policy/suction';

import * as given from './given';
import type { Carried } from './types';

const after = ({
  reading,
  numbers,
  carried,
}: {
  reading: Reading;
  numbers: number[];
  carried: Carried;
}) => {
  const valve = given.suction({ reading, numbers, carried });
  const { target, change, cut } = limit(
    given.limiter({ reading, numbers, carried })
  );
  const { open, event } = suction(valve);

  return {
    cut,
    carried: { ...carried, target, change, open, event, vacuum: valve.vacuum },
  };
};

export { after };
