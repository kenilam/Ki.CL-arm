import type { Box } from 'arm/protocol';

// MuJoCo is z up: the arm's x, y and z are its y, z and x.
const box = ({
  box: { min, max, yaw = 0 },
  name,
  group,
}: {
  box: Box;
  name: string;
  group: number;
}) => {
  const centre = [
    (min.z + max.z) / 2,
    (min.x + max.x) / 2,
    (min.y + max.y) / 2,
  ];
  const half = [(max.z - min.z) / 2, (max.x - min.x) / 2, (max.y - min.y) / 2];

  return {
    asset: '',
    geom: `<geom name="${name}" type="box" group="${group}" pos="${centre.join(' ')}" size="${half.join(' ')}" euler="0 0 ${yaw}"/>`,
  };
};

export { box };
