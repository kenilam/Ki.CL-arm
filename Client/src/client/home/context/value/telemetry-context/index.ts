import { useEffect, useRef } from 'react';

import type { Joints, Telemetry } from 'arm/protocol';
import type { consoles } from 'arm/hub';

// Both read and written every frame, so refs: `drawn` is each arm as drawn, eased toward its telemetry.
const useTelemetryContext = (hub: consoles.Console) => {
  const telemetry = useRef(new Map<string, Telemetry>());
  const drawn = useRef(new Map<string, Joints>());

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event' || message.event.type !== 'telemetry') {
        return;
      }

      telemetry.current.set(message.arm, message.event.report);
    });
  }, [hub]);

  return { drawn, telemetry };
};

export { useTelemetryContext };
