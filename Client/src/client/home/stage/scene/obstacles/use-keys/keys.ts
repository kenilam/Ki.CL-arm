import type { Obstacle } from 'arm/protocol';

import type { THREE } from 'arm/three';

import type { useHomeContext } from 'arm/client/home/context';

import { centre } from 'arm/client/home/stage/scene/centre';
import { centred } from 'arm/client/home/stage/scene/obstacles/centred';
import { step } from 'arm/client/home/stage/scene/obstacles/step';

type Pressed = Pick<
  ReturnType<typeof useHomeContext>,
  'place' | 'remove' | 'room' | 'select' | 'standing'
> & {
  box: Obstacle;
  controls: { target: THREE.Vector3; update: () => void } | null;
};

// As Unreal Engine's level editor has them.
const KEYS: Record<string, (pressed: Pressed) => void> = {
  End: ({ box, place, room }) => {
    const from = centre(box);
    const to = from.clone().setY((box.max.y - box.min.y) / 2);

    place(centred({ box, at: step({ room: room(), box, from, to }) }));
  },
  Delete: ({ box, remove }) => {
    remove(box);
  },
  Backspace: ({ box, remove }) => {
    remove(box);
  },
  f: ({ box, controls, standing }) => {
    controls?.target.copy(centre(standing(box)));
    controls?.update();
  },
  Escape: ({ select }) => {
    select(null);
  },
};

export { KEYS };
export type { Pressed };
