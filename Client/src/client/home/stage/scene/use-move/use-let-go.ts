import { THREE } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { dragged } from './dragged';
import type { Landing } from './movers';
import { renamed } from './renamed';
import { took } from './took';

// Let go on a spot other than its own, it waits there while the hub takes it, and goes back with its outline flashed red if the change is refused (D121); dragged where it can't land, it goes back flashed red too (D125). A selected pallet stays selected under its new id, and the view keeps what moved in sight without turning to it (D167). It settles once the hub has answered.
const useLetGo = () => {
  const {
    answered,
    back,
    change,
    flash,
    letGo,
    moving,
    select,
    selected,
    setMoved,
  } = useSceneContext();

  return async ({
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
    const far = press ? dragged({ at: event.nativeEvent, press }) : false;
    const now = letGo({ to });

    if (!landing) {
      return far ? flash(id) : null;
    }

    if (!now) {
      return null;
    }

    const follows = renamed({
      change: landing.change,
      floor: answered,
      selected,
    });

    const outcome = await change(landing.change);

    if (!('reason' in outcome)) {
      setMoved({ id: took(landing.change) });

      return follows ? select(follows) : null;
    }

    back({ now });
    flash(now.id);

    return null;
  };
};

export { useLetGo };
