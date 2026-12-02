import React from 'react';

import * as layout from 'arm/grid/layout';
import type { Rider as Spec } from 'arm/station/events';

import { useFloorContext } from 'arm/client/home/context';

import { Case, CaseProvider } from 'arm/client/home/stage/scene/context';
import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';

// At most this far past the hub's last word, in seconds: a missed message or two, not a runaway.
const AHEAD = 0.2;

const Rider: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { riders } = useFloorContext();
  const { line } = useLineContext();
  const own = riders.current.get(line.id)?.riders.find((one) => {
    return one.id === id;
  })?.own;

  const pose = () => {
    const told = riders.current.get(line.id);
    const now = told?.riders.find((one) => {
      return one.id === id;
    });

    if (!told || !now || !own) {
      return null;
    }

    // Carried on at belt speed between the hub's messages, so the case moves smoothly.
    const since = Math.min(AHEAD, (performance.now() - told.at) / 1000);
    const point = layout.onLine(
      line,
      Math.min(line.end, now.at + (told.running ? line.speed * since : 0))
    );

    return { at: { ...point, y: line.height + own.size[1] / 2 }, yaw: now.yaw };
  };

  return own ? (
    <CaseProvider
      glow={() => {
        return 'none';
      }}
      own={own}
      pose={pose}
    >
      <Case />
    </CaseProvider>
  ) : null;
};

export { Rider };
