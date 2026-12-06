import type { Layout } from 'arm/grid/layout';
import { fit, show, type Station } from 'arm/station/state';

const relayout = (station: Station, next: Layout) => {
  const fitted = fit(station, next);

  if (JSON.stringify(fitted) === JSON.stringify(station.layout)) {
    return;
  }

  station.layout.belts = fitted.belts;
  station.layout.shared = fitted.shared;
  station.layout.buffer = fitted.buffer;
  station.dirty = true;
  show(station);
};

export { relayout };
