import type { Shape } from 'arm/protocol';

// Obstacles that stand where they're put, and ones that move about the floor by themselves (D188).
const GROUPS = {
  static: ['block', 'post', 'cone', 'wall'],
  dynamic: ['walker'],
} as const satisfies Record<string, readonly Shape[]>;

export { GROUPS };
