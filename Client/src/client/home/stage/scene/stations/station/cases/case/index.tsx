import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { Case as Drawn, CaseProvider } from 'arm/client/home/stage/scene/case';
import {
  useQueue,
  useStationContext,
} from 'arm/client/home/stage/scene/stations/station/context';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();
  const find = () => {
    return cells.current.get(station.arm)?.cases.find((one) => {
      return one.id === id;
    });
  };
  const own = find();
  const { glow, ...handlers } = useQueue({ id });

  const pose = () => {
    const now = find();

    return now ? { at: now.at, yaw: now.yaw } : null;
  };

  return own ? (
    <CaseProvider glow={glow} own={own} pose={pose}>
      <group {...handlers}>
        <Drawn />
      </group>
    </CaseProvider>
  ) : null;
};

export { Case };
