import { useEffect, useState } from 'react';

import type { consoles } from 'arm/hub';
import type { Case } from 'arm/station/spec';

// The cases knocked loose where no arm stands, in the floor's frame, which the hub holds until an arm can take them (D178).
const useLooseContext = (hub: consoles.Console) => {
  const [loose, setLoose] = useState<Case[]>([]);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'loose') {
        return;
      }

      setLoose(message.cases);
    });
  }, [hub]);

  return { loose };
};

export { useLooseContext };
