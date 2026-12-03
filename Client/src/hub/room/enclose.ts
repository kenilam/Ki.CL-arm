import type { Box } from 'arm/protocol';

/** The square box round `box` as it is turned: what the arms' planner and sensors see of a turned obstacle until MuJoCo meets its real shape (step 5). */
const enclose = (box: Box): Box => {
  if (!box.yaw) {
    return box;
  }

  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  const [w, d] = [(box.max.x - box.min.x) / 2, (box.max.z - box.min.z) / 2];
  const [cos, sin] = [Math.abs(Math.cos(box.yaw)), Math.abs(Math.sin(box.yaw))];
  const [x, z] = [w * cos + d * sin, w * sin + d * cos];

  return {
    id: box.id,
    min: { x: cx - x, y: box.min.y, z: cz - z },
    max: { x: cx + x, y: box.max.y, z: cz + z },
  };
};

export { enclose };
