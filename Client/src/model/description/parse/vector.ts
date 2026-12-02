import type { Vector } from 'arm/model/description';

const read = (text = '0 0 0'): Vector => {
  const values = text.trim().split(/\s+/).map(Number);

  if (values.length !== 3 || values.some(Number.isNaN)) {
    throw new Error(`Not a vector: "${text}"`);
  }

  return [values[0], values[1], values[2]];
};

export { read };
