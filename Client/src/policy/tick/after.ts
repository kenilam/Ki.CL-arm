import { limit } from 'arm/policy/limiter';
import type { Reading } from 'arm/policy/reading';
import { suction } from 'arm/policy/suction';

import * as given from './given';
import type { Carried } from './types';

const after = ({
  reading,
  numbers,
  slow,
  carried,
}: {
  reading: Reading;
  numbers: number[];
  slow: boolean;
  carried: Carried;
}) => {
  const valve = given.suction({ reading, numbers, carried });
  const { target, change, cut } = limit(
    given.limiter({ reading, numbers, slow, carried })
  );
  const { open, event } = suction(valve);

  return {
    cut,
    carried: { ...carried, target, change, open, event, vacuum: valve.vacuum },
  };
};

export { after };
