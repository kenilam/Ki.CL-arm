import type { Box } from 'arm/protocol';

const SIDES = 24;

// MuJoCo has no cone, so it's a convex mesh standing on the box's floor, as wide as the box. Its vertices are its own frame's, base centre at the origin, z up.
const cone = ({
  box: { min, max },
  name,
  group,
}: {
  box: Box;
  name: string;
  group: number;
}) => {
  const radius = (max.x - min.x) / 2;
  const ring = Array.from({ length: SIDES }, (_unused, index) => {
    const angle = (2 * Math.PI * index) / SIDES;

    return [radius * Math.cos(angle), radius * Math.sin(angle), 0];
  });
  const vertices = [...ring, [0, 0, max.y - min.y]].flat();
  const at = [(min.z + max.z) / 2, (min.x + max.x) / 2, min.y];

  return {
    asset: `<mesh name="${name}" vertex="${vertices.join(' ')}"/>`,
    geom: `<geom name="${name}" type="mesh" mesh="${name}" group="${group}" pos="${at.join(' ')}"/>`,
  };
};

export { cone };
