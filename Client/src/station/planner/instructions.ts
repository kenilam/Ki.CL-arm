import type { Instruction } from 'arm/protocol';
import { type Move, stays } from 'arm/station/spec';

import { gate } from './gate';
import { inward } from './inward';

/**
 * A job as the arm takes it: each waypoint a move, and a pick or place after
 * the move that lands on the case. A place on a belt waits at a gate above
 * the belt first, opened once the belt is clear there, and only then comes
 * down. Once any case is down the arm goes back up the way it came, so it
 * doesn't wait at the stack, and off a belt it then swings in.
 * `acts` says which instruction does what, so a progress report can be read
 * back into the cell, and `owners` which move and waypoint each instruction
 * belongs to.
 */
const instructions = (moves: Move[]) => {
  const steps: Instruction[] = [];
  const owners: { move: number; step: number }[] = [];
  const acts: {
    step: number;
    move: Move;
    action: 'gate' | 'pick' | 'place';
  }[] = [];
  const add = (step: Instruction, owner: { move: number; step: number }) => {
    steps.push(step);
    owners.push(owner);

    return steps.length - 1;
  };

  moves.forEach((move, index) => {
    return move.waypoints.forEach(({ action, ease, facing, target }, step) => {
      const owner = { move: index, step };

      // Onto a belt, the arm waits above it for the hub's arm to say the belt is clear, then comes down.
      if (action === 'place' && !stays(move.to)) {
        acts.push({
          step: add({ do: 'gate', id: gate(move) }, owner),
          move,
          action: 'gate',
        });
      }

      add({ do: 'move', to: { at: target, facing }, ease }, owner);

      if (action) {
        acts.push({
          step: add({ do: action, case: move.id }, owner),
          move,
          action,
        });
      }

      if (action !== 'place') {
        return;
      }

      const up = move.waypoints[step - 1]?.target ?? target;

      add({ do: 'move', to: { at: up, facing }, ease: 'leave' }, owner);

      if (!stays(move.to)) {
        add(
          { do: 'move', to: { at: inward(up), facing }, ease: 'swing' },
          owner
        );
      }
    });
  });

  return { steps, acts, owners };
};

export { instructions };
