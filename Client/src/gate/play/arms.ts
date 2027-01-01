import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub';
import type { start } from 'arm/training/start';

type Started = ReturnType<typeof start>;

/** Every arm as its station has it now, and whether its alarm is on. */
const arms = ({ hub, threads }: Started) => {
  return [...threads].map(([id, { station }]) => {
    return { ...station.picture(), alarm: hub.alarms.has(id) };
  });
};

type Arm = ReturnType<typeof arms>[number];

/** Whether the arm is on a job or planning its next: what its time a case counts (D293). */
const working = ({ alarm, holding, job, queue }: Arm) => {
  return !alarm && (!!job || !!holding || queue.length > 0);
};

/** Whether nothing on the floor is under way: no arm at work, no case coming to rest on a belt, and none riding one that runs. An arm with its alarm on does nothing more (D185). */
const still = (all: Arm[], hub: Hub) => {
  return (
    !all.some((arm) => {
      return working(arm) || arm.landing.size > 0;
    }) &&
    ![...hub.riders].some(([line, riders]) => {
      return riders.length > 0 && hub.running.get(line);
    })
  );
};

/** The cases given up (D372): refused or waiting for the cell to change, and those an arm with its alarm on holds or still has to take, off its queue or off the belt. */
const givenUp = (all: Arm[], hub: Hub) => {
  const riding = [...hub.riders.values()].flat();

  return new Set(
    all.flatMap(({ alarm, hex, holding, job, parked, queue }) => {
      return [
        ...parked.keys(),
        ...(alarm
          ? [
              ...queue.map(({ target }) => {
                return target;
              }),
              ...riding
                .filter(({ to }) => {
                  return to && index(to) === index(hex);
                })
                .map(({ id }) => {
                  return id;
                }),
              ...(job ? [job.target] : []),
              ...(holding ? [holding.id] : []),
            ]
          : []),
      ];
    })
  );
};

export { arms, givenUp, still, working };
