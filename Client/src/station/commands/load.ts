import type { Box } from 'arm/protocol';
import * as links from 'arm/station/links';
import * as state from 'arm/station/state';

/** Starts over with `catalogue` the obstacles the cell may hold, the arm sent home. */
const load = (station: state.Station, catalogue: Box[]) => {
  station.claims.clear();
  station.stuck.clear();
  station.layout.pallets.splice(0);
  station.outbound = [];
  station.cases = {};
  station.catalogue = catalogue;
  station.sensed.clear();
  station.loose.clear();
  station.noted.clear();
  station.riders.clear();
  station.moving.clear();
  station.queue = [];
  station.aside.clear();
  station.buffered = [];
  station.job = null;
  station.holding = null;
  station.touching = false;
  station.halted = null;
  station.trail = [];
  station.backing = null;
  station.slow = false;
  station.answering = null;
  station.paused = false;
  station.parked.clear();
  station.failures.clear();
  station.waiting.clear();
  station.stalled = 0;
  links.greet(station);
  state.show(station);
};

export { load };
