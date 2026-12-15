// A flat-topped hexagon's corners on the floor, lifted a hair so the outline isn't lost in it.
const corners = ({
  radius,
  at = { x: 0, z: 0 },
  lift = 0.003,
}: {
  radius: number;
  at?: { x: number; z: number };
  lift?: number;
}) => {
  return Array.from({ length: 7 }, (_, index) => {
    const angle = (index * Math.PI) / 3;

    return [
      at.x + radius * Math.cos(angle),
      lift,
      at.z + radius * Math.sin(angle),
    ] as [number, number, number];
  });
};

export { corners };
