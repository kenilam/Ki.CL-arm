import type { Drive } from 'arm/controller/servo';
import type { Arm } from 'arm/controller/state';
import * as model from 'arm/model/arm';

/** The policy's job going on from joints that were held still meanwhile: its targets are where they stand, with no change under way. */
const rejoin = ({
  following: { carried },
  drive,
}: {
  following: NonNullable<Arm['following']>;
  drive: Drive;
}): NonNullable<Arm['following']> => {
  const target = model.values(drive.joints);

  return {
    carried: {
      ...carried,
      target,
      change: target.map(() => {
        return 0;
      }),
    },
    from: target,
    left: 0,
  };
};

export { rejoin };
