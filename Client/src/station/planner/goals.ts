import type { Instruction } from 'arm/protocol';
import { type Case, type Move, stays } from 'arm/station/spec';
import { place } from 'arm/station/world';

import { gate } from './gate';
import type { instructions } from './instructions';

/**
 * A move as the policy takes it: take the case, or none when `holding` it
 * already, then set it where the move ends, as the station's picture will
 * hold it there (D292, D369). Onto a belt the arm waits at a gate in
 * between, with the case on its pad. `acts` and `owners` are as a path's.
 */
const goals = ({
  move,
  own,
  holding,
}: {
  move: Move;
  own: Case;
  holding: boolean;
}): ReturnType<typeof instructions> => {
  const { at, size, yaw } = place(
    { cases: { [move.id]: own } },
    move.id,
    move.at,
    move.facing
  ).cases[move.id];
  const goal = { case: move.id, spot: { at, size, yaw } };
  const last = move.waypoints.length - 1;
  const all: { step: Instruction; action: 'gate' | 'pick' | 'place' }[] = [
    { step: { do: 'take', ...goal }, action: 'pick' },
    { step: { do: 'gate', id: gate(move) }, action: 'gate' },
    { step: { do: 'set', ...goal }, action: 'place' },
  ];
  const made = all.filter(({ action }) => {
    return !(
      (action === 'pick' && holding) ||
      (action === 'gate' && stays(move.to))
    );
  });

  return {
    steps: made.map(({ step }) => {
      return step;
    }),
    acts: made.map(({ action }, step) => {
      return { step, move, action };
    }),
    owners: made.map(({ action }) => {
      return { move: 0, step: action === 'pick' ? 0 : last };
    }),
  };
};

export { goals };
