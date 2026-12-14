import type { Frame, Saved } from './types';

type Frames = { [K in Frame['type']]: Extract<Frame, { type: K }> };

type Moves = {
  [K in keyof Frames]: (hub: Saved['hub'], frame: Frames[K]) => void;
};

/** Each body the copy holds, moved to where its newest frame has it. */
const MOVES: Moves = {
  event: ({ stations }, { event }) => {
    if (event.type !== 'telemetry') {
      return;
    }

    stations.forEach(({ thread }) => {
      if (thread.station.id === event.report.arm) {
        thread.station.telemetry = event.report;
      }
    });
  },
  riders: ({ riders }, { line, riders: newest }) => {
    const by = new Map(
      newest.map((rider) => {
        return [rider.id, rider];
      })
    );

    riders.set(
      line,
      (riders.get(line) ?? []).map((rider) => {
        return by.get(rider.id) ?? rider;
      })
    );
  },
  loose: ({ loose }, { cases }) => {
    cases.forEach((own) => {
      const kept = loose.get(own.id);

      if (kept) {
        loose.set(own.id, { ...kept, own });
      }
    });
  },
  walkers: ({ walkers }, { walkers: newest }) => {
    newest.forEach((walker) => {
      if (walkers.has(walker.id)) {
        walkers.set(walker.id, walker);
      }
    });
  },
};

const move = <K extends keyof Frames>(
  hub: Saved['hub'],
  frame: Frames[K] & { type: K }
) => {
  MOVES[frame.type](hub, frame);
};

/**
 * A floor taken over on this device after a drop (D206, D207, D209): every
 * world left out, for each station to build from its record, and each body
 * moved to where the newest frame has it. A frame moves only what the copy
 * holds, so a case the copy has elsewhere keeps its place. The floor says
 * it once, in a line of its own.
 */
const takeover = ({ saved, frames }: { saved: Saved; frames: Frame[] }) => {
  const { hub } = saved;

  hub.stations.forEach(({ thread }) => {
    thread.station.scratch = null;
    thread.station.trial = null;
    thread.arm.world = null;
  });
  frames.forEach((frame) => {
    move(hub, frame);
  });
  hub.events.push({
    hex: null,
    arm: null,
    event: { type: 'note', key: 'takeover', level: 'info' },
  });

  return saved;
};

export { takeover };
