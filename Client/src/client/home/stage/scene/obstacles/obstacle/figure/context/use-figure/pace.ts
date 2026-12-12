import type { figure } from 'arm/client/home/shapes';

// Metres walked in one stride of both legs, and how far a leg and an arm swing either way, in radians.
const STRIDE = 1.4;
const SWING = { legs: 0.45, arms: 0.35 };

/** Swings the legs, and the arms against them, by how far the figure was carried this frame: one that stands where the hub holds it stops mid-stride, and one that stops walking eases still. */
const pace = ({
  limbs,
  stride,
  walked,
  walking,
  share,
}: {
  limbs: ReturnType<typeof figure>['limbs'];
  stride: { phase: number; swing: number };
  walked: number;
  walking: boolean;
  share: number;
}) => {
  stride.phase += (walked / STRIDE) * Math.PI * 2;
  stride.swing += (Number(walking) - stride.swing) * share;

  const angle = Math.sin(stride.phase) * stride.swing;

  limbs.legs.forEach((leg, side) => {
    leg.rotation.x = angle * SWING.legs * (side ? 1 : -1);
  });
  limbs.arms.forEach((arm, side) => {
    arm.rotation.x = angle * SWING.arms * (side ? -1 : 1);
  });
};

export { pace };
