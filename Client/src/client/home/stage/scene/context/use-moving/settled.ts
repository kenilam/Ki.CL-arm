import type { Moving, Ref } from './types';

// How quickly what goes back eases to where it stood, per second.
const SPRING = 12;

// Refused by the hub, it goes back.
const back = ({ now }: { now: Moving }) => {
  now.state = 'back';
};

// The drag of `id` is over, unless it's already going back; says whether it was still held.
const drop = ({
  id,
  kind,
  moving,
}: Pick<Moving, 'id' | 'kind'> & { moving: Ref }) => {
  const now = moving.current;

  if (now?.kind !== kind || now.id !== id || now.state === 'back') {
    return false;
  }

  moving.current = null;

  return now.state === 'held';
};

// Going back, it eases toward where it stood, and is let go once there.
const spring = ({ delta, moving }: { delta: number; moving: Ref }) => {
  const now = moving.current;

  if (now?.state !== 'back') {
    return;
  }

  now.at.lerp(now.from, 1 - Math.exp(-SPRING * delta));

  if (now.at.distanceTo(now.from) < 1e-3) {
    moving.current = null;
  }
};

export { back, drop, spring };
