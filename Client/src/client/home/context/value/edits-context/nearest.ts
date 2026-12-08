type Spot = { centre: { x: number; z: number } };

// The spot nearest a point on the floor, no farther from it than `within`.
const nearest = <Found extends Spot>({
  at,
  spots,
  within = Infinity,
}: {
  at: { x: number; z: number };
  spots: Found[];
  within?: number;
}) => {
  const distance = ({ centre }: Spot) => {
    return Math.hypot(centre.x - at.x, centre.z - at.z);
  };

  return (
    spots
      .filter((spot) => {
        return distance(spot) <= within;
      })
      .toSorted((a, b) => {
        return distance(a) - distance(b);
      })[0] ?? null
  );
};

export { nearest };
