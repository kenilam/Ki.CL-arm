import type { Segment } from './types';

const finished = (segment: Segment) => {
  return segment.travelled >= segment.length;
};

export { finished };
