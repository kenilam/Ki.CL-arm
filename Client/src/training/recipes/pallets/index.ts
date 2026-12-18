import * as edits from 'arm/edits';
import { index } from 'arm/grid/hex';

import { known } from 'arm/training/recipes/known';
import { repeat } from 'arm/training/recipes/repeat';
import type { Step } from 'arm/training/recipes/types';

import { add } from './add';

const pallets = ({ made, draw, settings }: Step) => {
  const loaders = edits
    .slots(known(made))
    .filter(({ at, to }) => {
      return index(to) !== index(at.parent);
    })
    .map(({ at }) => {
      return at.parent;
    })
    .filter((hex, at, all) => {
      return (
        all.findIndex((one) => {
          return index(one) === index(hex);
        }) === at
      );
    });

  return loaders.reduce((current, hex) => {
    return repeat({
      made: current,
      count: draw.whole(settings.pallets.count),
      tries: settings.tries,
      edit: (latest) => {
        return add({ made: latest, draw, hex });
      },
    });
  }, made);
};

export { pallets };
