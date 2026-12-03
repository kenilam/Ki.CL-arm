// Protocol
import type { Box, Joints } from 'arm/protocol';

// Model
import * as arm from 'arm/model/arm';
import * as frames from 'arm/model/frames';

/** How far a sensor sees, in metres. */
const RANGE = 0.5;

/** Half the angle of a sensor's view, in radians: a half sphere. */
const CONE = Math.PI / 2;

const SENSORS = arm.MODEL.sensors;

/**
 * What each sensor sees with the arm posed at `joints`: for every sensor with
 * something in its cone and range, each box it sees and how far away its
 * nearest point is. A box is seen as soon as that point is within range and
 * inside the cone.
 */
const sight = (joints: Joints, boxes: Box[], range = RANGE) => {
  const linked = frames.frames(joints);
  const seen = new Map<string, { id: string; distance: number }[]>();

  for (const sensor of SENSORS) {
    const origin = frames.place({
      frame: linked[sensor.link],
      point: sensor.position,
    });
    const look = frames.aim({
      frame: linked[sensor.link],
      direction: sensor.direction,
    });

    for (const { id, min, max } of boxes) {
      const nearest = {
        x: Math.min(Math.max(origin.x, min.x), max.x),
        y: Math.min(Math.max(origin.y, min.y), max.y),
        z: Math.min(Math.max(origin.z, min.z), max.z),
      };
      const offset = {
        x: nearest.x - origin.x,
        y: nearest.y - origin.y,
        z: nearest.z - origin.z,
      };
      const distance = Math.hypot(offset.x, offset.y, offset.z);
      const facing =
        distance === 0 ||
        (offset.x * look.x + offset.y * look.y + offset.z * look.z) /
          distance >=
          Math.cos(CONE);

      if (distance <= range && facing) {
        seen.set(sensor.id, [...(seen.get(sensor.id) ?? []), { id, distance }]);
      }
    }
  }

  return seen;
};

/** The ids of the boxes each sensor sees, for sensors that see any. */
const sense = (joints: Joints, boxes: Box[], range = RANGE) => {
  return new Map(
    [...sight(joints, boxes, range)].map(([sensor, seen]) => {
      return [
        sensor,
        seen.map(({ id }) => {
          return id;
        }),
      ];
    })
  );
};

/** Each sensor's distance to the nearest box it sees, in the description's order; `Infinity` when it sees none. */
const distances = (joints: Joints, boxes: Box[]) => {
  const seen = sight(joints, boxes);

  return SENSORS.map(({ id }) => {
    return Math.min(
      ...(seen.get(id) ?? []).map(({ distance }) => {
        return distance;
      })
    );
  });
};

export { CONE, RANGE, SENSORS, distances, sense };
