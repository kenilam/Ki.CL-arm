import type { Box } from 'arm/protocol';

// How far one turn goes: an eighth of a full turn, 45 degrees.
const STEP = Math.PI / 4;

/** `box` turned one step further about its own upright centre line. The yaw keeps counting past a full turn, so whatever shows it can keep turning the same way. */
const turned = (box: Box): Box => {
  return { ...box, yaw: (box.yaw ?? 0) + STEP };
};

export { turned };
