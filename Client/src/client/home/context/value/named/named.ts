import type { Event } from 'arm/station/events';

import { numbers } from './numbers';
import { obstacles } from './obstacles';
import { pallet } from './pallet';
import { receival } from './receival';
import { station } from './station';
import type { Room } from './types';

// What a note names as the floor stands now, each thing by its number and its picture, a pallet's with its pile as it is (D135, D143, D144); null when anything it names is gone. A case goes by the pallet it came from.
const named = ({
  arm,
  values = {},
  ...room
}: Pick<Extract<Event, { type: 'note' }>, 'values'> & {
  arm?: string;
} & Room) => {
  const naming = { arm, number: numbers(room), room };
  const said = {
    // A note of the floor's own names no arm (D160).
    arm: arm === undefined ? undefined : station({ ...naming, arm }),
    pallet:
      values.case || values.pallet
        ? pallet({
            ...naming,
            id: values.case
              ? room.origins.current.get(values.case)
              : values.pallet,
          })
        : undefined,
    receival:
      values.receival === undefined || arm === undefined
        ? undefined
        : receival({ arm, number: values.receival, room }),
    obstacles:
      values.obstacles && obstacles({ ...naming, ids: values.obstacles }),
  };

  if (
    said.arm === null ||
    said.pallet === null ||
    said.receival === null ||
    said.obstacles === null
  ) {
    return null;
  }

  return {
    arm: said.arm,
    pallet: said.pallet,
    receival: said.receival,
    obstacles: said.obstacles,
  };
};

type Names = NonNullable<ReturnType<typeof named>>;

export { named };
export type { Names };
