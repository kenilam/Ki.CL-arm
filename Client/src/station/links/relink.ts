import type { Link } from 'arm/protocol';
import type { Station } from 'arm/station/state';

import { handover } from './handover';

/**
 * Puts the arm on `to` instead of the link it has now. Make before break:
 * the old arm is held where it is while the new link dials in, which over
 * a tunnel takes seconds, and the handover is made on the new arm's first
 * telemetry, so the picture never freezes or jumps. Then a case on the old
 * pad goes back where it stood, the order goes back to the front of the
 * queue, the new arm is seeded with where the old one stood, and it plans
 * on from there. No homing first: the planner starts from telemetry.
 */
const relink = (station: Station, to: Link) => {
  station.dialling?.stop();
  station.dialling?.link.close();
  station.link.send({ type: 'hold', arm: station.id });

  const stop = to.listen((report) => {
    if (report.type !== 'telemetry') {
      return;
    }

    stop();
    handover(station, to);
  });

  station.dialling = { link: to, stop };
  // Any command boots the arm on a bridge, and its telemetry then says it is there.
  to.send({ type: 'stop', arm: station.id });
  to.send({ type: 'reset', arm: station.id });
};

export { relink };
