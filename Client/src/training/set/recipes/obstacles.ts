import { centre } from 'arm/grid/hex';
import type { Shape } from 'arm/protocol';

import { box } from './boxes';
import { place } from './place';
import { repeat } from './repeat';
import type { Step } from './types';

const SHAPES: Exclude<Shape, 'walker'>[] = ['block', 'post', 'wall', 'cone'];

const obstacles = ({ made, draw, settings }: Step) => {
  return SHAPES.reduce((current, shape) => {
    return repeat({
      made: current,
      count: draw.whole(settings.obstacles[shape].count),
      tries: settings.tries,
      edit: (latest) => {
        return place({
          made: latest,
          box: box({
            shape,
            id: draw.name(shape, latest.obstacles.length),
            draw,
            settings: settings.obstacles,
          }),
          at: draw.around({
            at: centre(draw.pick(latest.stations).hex),
            from: 0,
            to: settings.obstacles.within,
          }),
        });
      },
    });
  }, made);
};

export { obstacles };
