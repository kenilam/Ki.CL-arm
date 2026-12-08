import { useLayoutEffect } from 'react';

import type { Kind } from 'arm/client/home/kinds';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { useHold } from 'arm/client/home/stage/scene/use-hold';

// Once the hub draws what was let go from somewhere else, or not at all, the drag is over: its shift went with the old drawing, so it's dropped before the new one shows. One that goes while held lets the view go.
const useDrawn = ({
  from,
  id,
  kind,
}: {
  from: { x: number; z: number };
  id: string;
  kind: Kind;
}) => {
  const { drop, show } = useSceneContext();
  const { hold } = useHold();

  useLayoutEffect(() => {
    return () => {
      if (!drop({ id, kind })) {
        return;
      }

      hold(false);
      show(null);
    };
  }, [drop, from.x, from.z, hold, id, kind, show]);
};

export { useDrawn };
