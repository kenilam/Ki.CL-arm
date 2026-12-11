import type { Box, Placement, Solids } from 'arm/protocol';
import { index } from 'arm/grid/hex';
import type { Layout } from 'arm/grid/layout';
import * as belts from 'arm/station/belts';
import type { Event, Other, Rider } from 'arm/station/events';
import type { Case } from 'arm/station/spec';
import type { Answer, Inbound, Input, Spec, Stats } from 'arm/station/serve';
import type * as commands from 'arm/station/commands';
import * as state from 'arm/station/state';
import * as watchers from 'arm/station/watchers';

/**
 * A station as the hub sees it, wherever it runs. What the hub changes is
 * sent on and taken before the station's next tick; what the hub asks is
 * read from the picture the station answered its last tick with, by the
 * station's own rules. Between ticks no station runs, so that picture is
 * the station as it stands, until the hub sends it a change.
 */
const create = ({
  spec,
  post,
  close,
}: {
  spec: Spec;
  post: (message: Inbound) => void;
  close: () => void;
}) => {
  let picture = state.picture({ ...state.boot(spec) });
  let hex = spec.hex;
  let changed = false;
  const events: Event[] = [];
  const offered: Rider[] = [];
  const handed: Input['handed'] = [];
  // Where each case the station holds stands in its arm's world, and the ones that moved in the last tick (D178).
  const placed = new Map<string, Placement>();
  let moving = new Set<string>();
  const answers: (() => void)[] = [];
  let stats: Stats = { took: 0, heap: 0, built: 0 };

  const send = (message: Inbound) => {
    changed = true;
    post(message);
  };

  const station = {
    id: spec.id,
    get hex() {
      return hex;
    },
    get layout() {
      return picture.layout;
    },
    /** Whether the picture shows every change the hub has sent since. */
    get answered() {
      return !changed;
    },
    /** How hard the station's thread worked on its last tick (D186). */
    get stats() {
      return stats;
    },
    /** Runs the station and its arm's world for a tick; `answered` is called once the station has answered. */
    tick: (input: Omit<Input, 'offered' | 'handed'>, answered: () => void) => {
      answers.push(answered);
      post({
        type: 'tick',
        ...input,
        offered: offered.splice(0),
        handed: handed.splice(0),
      });
    },
    /** A case at this arm's end of a belt, offered with the next tick: the station says whether it took it. */
    offer: (rider: Rider) => {
      offered.push(rider);
    },
    /** A loose case in this arm's cell, in the floor's frame, handed it with the next tick: its world has it from then (D178). */
    hand: (own: Case, to: Input['handed'][number]['to']) => {
      handed.push({ own, to });
    },
    drain: () => {
      return events.splice(0);
    },
    /** The cases the station holds, where its arm's world last had them, each standing still unless it moved in the last tick or is in the grip. */
    cases: (): Other[] => {
      return [...placed.values()].map((one) => {
        return {
          ...one,
          resting: !moving.has(one.id) && one.id !== picture.holding?.id,
        };
      });
    },
    snapshot: () => {
      return watchers.snapshot(picture);
    },
    bound: (belt: string) => {
      return state.bound(picture, belt);
    },
    clash: (next: Layout) => {
      return state.clash(picture, next);
    },
    emptied: () => {
      return state.emptied(picture);
    },
    clear: (belt: string) => {
      return belts.clear(picture, belt);
    },
    ready: (belt: string) => {
      return belts.ready(picture, belt);
    },
    buffer: (queue: string[]) => {
      send({ type: 'buffer', queue });
    },
    leave: () => {
      send({ type: 'leave' });
    },
    load: (catalogue: Box[]) => {
      send({ type: 'load', catalogue });
    },
    obstacles: (catalogue: Box[], moved: boolean) => {
      send({ type: 'obstacles', catalogue, moved });
    },
    /** The pile the visitor set anew on a pallet on this arm's slots (D178). */
    pile: (id: string, cases: Case[]) => {
      send({ type: 'pile', id, cases });
    },
    relayout: (layout: Layout) => {
      send({ type: 'relayout', layout });
    },
    /** Moves the arm with its unit (D125): the hub moves it, so it knows the cell at once. */
    relocate: (to: Parameters<typeof commands.relocate>[1]) => {
      hex = to.hexes.get(index(hex)) ?? hex;
      send({ type: 'relocate', to });
    },
    solids: (solids: Omit<Solids, 'cases'>) => {
      post({ type: 'solids', solids });
    },
    // A tick still waiting settles, so the hub's clock never waits on a station that's gone.
    close: () => {
      close();
      answers.splice(0).forEach((answered) => {
        return answered();
      });
    },
  };

  const answer = (given: Answer) => {
    picture = given.picture;
    stats = given.stats;
    changed = false;
    events.push(...given.events);
    moving = new Set(
      given.moved.map(({ id }) => {
        return id;
      })
    );
    given.moved.forEach((one) => {
      placed.set(one.id, one);
    });
    [...placed.keys()].forEach((id) => {
      if (
        !picture.cases[id] &&
        picture.holding?.id !== id &&
        !picture.landing.has(id)
      ) {
        placed.delete(id);
      }
    });
    answers.shift()?.();
  };

  return { station, answer };
};

type Station = ReturnType<typeof create>['station'];

export { create };
export type { Station };
