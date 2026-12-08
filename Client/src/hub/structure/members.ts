import * as lines from 'arm/hub/lines';
import type { Hub, Structure } from 'arm/hub/state';

type Floor = Structure & Pick<Hub, 'floor'>;

// An arm with every belt it loads and the arms at their ends.
const loading = (floor: Floor, id: string) => {
  const loaded = floor.floor.filter((found) => {
    return (
      !floor.leaving.lines.has(found.id) &&
      lines.loaders(floor, found).some(({ arm }) => {
        return arm === id;
      })
    );
  });

  return {
    arms: [
      id,
      ...loaded.flatMap((found) => {
        return lines.last(floor, found).map(({ arm }) => {
          return arm;
        });
      }),
    ],
    belts: loaded.map((found) => {
      return found.id;
    }),
  };
};

// A belt with its end arms and every arm that loads it, with theirs.
const belted = (floor: Floor, id: string) => {
  const found = floor.floor.filter((one) => {
    return one.id === id && !floor.leaving.lines.has(id);
  });
  const theirs = found
    .flatMap((one) => {
      return lines.loaders(floor, one);
    })
    .map(({ arm }) => {
      return loading(floor, arm);
    });

  return {
    arms: [
      ...found.flatMap((one) => {
        return lines.last(floor, one).map(({ arm }) => {
          return arm;
        });
      }),
      ...theirs.flatMap(({ arms }) => {
        return arms;
      }),
    ],
    belts: [
      ...found.map((one) => {
        return one.id;
      }),
      ...theirs.flatMap(({ belts }) => {
        return belts;
      }),
    ],
  };
};

// What moves with an arm or a belt (D125): a belt as above, and an arm with each belt it loads taken as that belt is, so every arm on it comes too.
const MEMBERS = {
  arm: (floor: Floor, id: string) => {
    const whole = loading(floor, id).belts.map((belt) => {
      return belted(floor, belt);
    });

    return {
      arms: [
        id,
        ...whole.flatMap(({ arms }) => {
          return arms;
        }),
      ],
      belts: whole.flatMap(({ belts }) => {
        return belts;
      }),
    };
  },
  belt: belted,
};

export { MEMBERS };
