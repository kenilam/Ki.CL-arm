import type { Extent } from 'arm/station/spec';

/** How much two boxes overlap from above, in square metres. */
const shared = (a: Extent, b: Extent) => {
  return (
    Math.max(0, Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x)) *
    Math.max(0, Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z))
  );
};

export { shared };
