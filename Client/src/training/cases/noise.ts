/** A number drawn from a normal distribution round 0 with spread `sigma`. */
const noise = (sigma: number) => {
  return (
    sigma *
    Math.sqrt(-2 * Math.log(1 - Math.random())) *
    Math.cos(2 * Math.PI * Math.random())
  );
};

export { noise };
