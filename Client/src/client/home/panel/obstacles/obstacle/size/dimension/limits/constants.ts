// The axes each field sizes: a cone's radius sets its width and depth together, so it stays round.
const AXES = {
  width: ['x'],
  height: ['y'],
  depth: ['z'],
  radius: ['x', 'z'],
} as const;

// A field's value against the extent it sets: a radius is half of it.
const SCALE = { width: 1, height: 1, depth: 1, radius: 0.5 };

const MIN = 0.05;

export { AXES, MIN, SCALE };
