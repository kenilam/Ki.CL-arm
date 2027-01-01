import * as jobs from 'arm/station/jobs';
import * as links from 'arm/station/links';
import * as reports from 'arm/station/reports';
import * as state from 'arm/station/state';

import * as buffer from './buffer';
import * as close from './close';
import * as drain from './drain';
import * as heap from './heap';
import * as land from './land';
import * as leave from './leave';
import * as load from './load';
import * as obstacles from './obstacles';
import * as others from './others';
import * as pause from './pause';
import * as picture from './picture';
import * as pile from './pile';
import * as play from './play';
import * as ready from './ready';
import * as receive from './receive';
import * as relayout from './relayout';
import * as relocate from './relocate';
import * as rest from './rest';
import * as save from './save';
import * as snapshot from './snapshot';
import * as solids from './solids';
import * as take from './take';
import * as step from './step';
import * as tick from './tick';
import * as walkers from './walkers';

/**
 * The software fitted to one arm: its picture of the cell round it, the
 * planner that turns a pallet's queue into jobs, and the wire to its
 * controller. It reads the pallets on its slots that the hub hands it each
 * tick, picks up the ones with cases queued, works out drop and way for each case onto the
 * belt line past it, and puts a pallet back when its queue is done. At the
 * end of a line it takes what arrives off the belt onto pallets of its
 * own, one on each free slot in turn; with the last one full it stops,
 * alarm on, and the rest of the floor goes on (D185).
 */
/** What stands round an arm before the hub has said. */
const NOTHING = { obstacles: [], pallets: [], belts: [], cases: [] };

const create = ({
  id,
  hex,
  layout,
  link,
  policy = null,
  saved,
}: Pick<state.Station, 'id' | 'hex' | 'layout' | 'link'> & {
  policy?: state.Station['policy'];
  saved?: state.Saved;
}) => {
  const station: state.Station = saved
    ? state.restore({ saved, link })
    : {
        ...state.boot({ id, hex, layout, policy }),
        link,
        unlisten: () => {},
        scratch: state.scratch({ solids: NOTHING, from: null }),
        trial: state.trial({ solids: NOTHING, from: null }),
      };

  station.unlisten = link.listen((report) => {
    return reports.handle(station, report);
  });

  // A copy's worlds are built from the record at once, and its arm answers the takeover as a P0 rather than the plan it was working out (D208, D209).
  if (saved && !saved.scratch) {
    links.solids(station);
  } else if (saved?.planning) {
    jobs.rework({ station, by: saved.planning.by });
  }

  return {
    id,
    get hex() {
      return station.hex;
    },
    layout,
    ...buffer.create(station),
    ...close.create(station),
    ...drain.create(station),
    ...heap.create(station),
    ...land.create(station),
    ...leave.create(station),
    ...load.create(station),
    ...obstacles.create(station),
    ...others.create(station),
    ...pause.create(station),
    ...picture.create(station),
    ...pile.create(station),
    ...play.create(station),
    ...ready.create(station),
    ...receive.create(station),
    ...relayout.create(station),
    ...relocate.create(station),
    ...rest.create(station),
    ...save.create(station),
    ...snapshot.create(station),
    ...solids.create(station),
    ...take.create(station),
    ...step.create(station),
    ...tick.create(station),
    ...walkers.create(station),
  };
};

type Station = ReturnType<typeof create>;

export { create };
export type { Station };
