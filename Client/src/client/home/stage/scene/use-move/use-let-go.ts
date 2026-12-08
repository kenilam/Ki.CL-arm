import { THREE } from 'arm/three';

import { DRAG } from 'arm/client/home/stage/scene/constants';
import { useSceneContext } from 'arm/client/home/stage/scene/context';

import type { Landing } from './movers';

// Let go on a spot other than its own, it waits there while the hub takes it, and goes back with its outline flashed red if the change is refused (D121); dragged where it can't land, it goes back flashed red too (D125).
const useLetGo = () => {
  const { back, change, flash, letGo, moving } = useSceneContext();

  return ({
    event,
    id,
    landing,
  }: {
    event: { nativeEvent: { clientX: number; clientY: number } };
    id: string;
    landing: Landing | null;
  }) => {
    const to = landing
      ? new THREE.Vector3(landing.spot.centre.x, 0, landing.spot.centre.z)
      : null;
    const press = moving.current?.press;
    const dragged = press
      ? Math.hypot(
          event.nativeEvent.clientX - press.clientX,
          event.nativeEvent.clientY - press.clientY
        ) > DRAG
      : false;
    const now = letGo({ to });

    if (!landing) {
      return dragged ? flash(id) : null;
    }

    if (!now) {
      return;
    }

    void change(landing.change).then((outcome) => {
      if (!('reason' in outcome)) {
        return;
      }

      back({ now });
      flash(now.id);
    });
  };
};

export { useLetGo };
