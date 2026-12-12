import type { Shape } from 'arm/protocol';

import type { Dimension, Props } from './types';

import { solid } from './solid';
import { walker } from './walker';

const KINDS = {
  block: solid,
  post: solid,
  cone: solid,
  wall: solid,
  walker,
} satisfies Record<Shape, typeof solid>;

/** The axes a field for `dimension` sizes on `shape`. */
const axesOf = ({
  shape,
  dimension,
}: {
  shape: Shape;
  dimension: Dimension;
}) => {
  return KINDS[shape].axes(dimension);
};

/** What a field may take: its least and most, its value, the box a size sends as put and the box it would stand as. */
const limits = (props: Props) => {
  return KINDS[props.box.shape].limits(props);
};

export { axesOf, limits };
