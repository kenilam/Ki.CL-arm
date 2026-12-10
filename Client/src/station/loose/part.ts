import * as jobs from 'arm/station/jobs';
import type { Station } from 'arm/station/state';

/** The station lets case `id` go to another world: off its record, its queues and the job under way (D178). */
const part = (station: Station, id: string) => {
  const { [id]: _gone, ...cases } = station.cases;

  station.cases = cases;
  station.loose.delete(id);
  station.aside.delete(id);
  station.noted.delete(id);
  station.buffered = station.buffered.filter((one) => {
    return one !== id;
  });
  station.queue = station.queue.filter(({ target }) => {
    return target !== id;
  });

  if (station.parked.has(id)) {
    jobs.unpark(station, id);
  }

  if (
    station.job?.moves.some((move) => {
      return move.id === id;
    })
  ) {
    jobs.abandon(station);
  }
};

export { part };
