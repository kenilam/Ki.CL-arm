/**
 * The pad is a rectangle, so it lines up the same turned half a turn either
 * way. This picks the roll within a quarter turn of straight.
 */
const quarter = (angle: number) => {
  return angle - Math.PI * Math.round(angle / Math.PI);
};

export { quarter };
