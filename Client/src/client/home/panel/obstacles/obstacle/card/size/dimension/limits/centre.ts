import type { Box } from 'arm/protocol';

const centre = ({ box, axis }: { box: Box; axis: 'x' | 'z' }) => {
  return (box.min[axis] + box.max[axis]) / 2;
};

export { centre };
