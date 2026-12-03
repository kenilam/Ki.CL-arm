import { speed } from './speed';
import type { Segment } from './types';

/** The segment `dt` seconds further on. */
const advance = (segment: Segment, dt: number): Segment => {
  return {
    ...segment,
    travelled: Math.min(
      segment.length,
      segment.travelled +
        speed(
          segment.ease,
          segment.travelled,
          segment.length - segment.travelled
        ) *
          dt
    ),
  };
};

export { advance };
