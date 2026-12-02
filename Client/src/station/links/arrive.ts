import type { Joints, Link } from 'arm/protocol';
import * as kinematics from 'arm/model/kinematics';
import { ARRIVE, CLOSE } from 'arm/station/constants';
import * as jobs from 'arm/station/jobs';
import * as state from 'arm/station/state';

/**
 * An arm with a body has to get there first: the floor stays paused until its pad is at the pose the
 * old arm left, or it has had its time. An arm that is its own model is there at once.
 */
const arrive = (
  station: state.Station,
  to: Link,
  {
    stood,
    step,
    job,
  }: { stood: Joints | undefined; step: number; job: state.Station['job'] }
) => {
  const resume = () => {
    settle();
    station.dialling = null;

    if (job) {
      jobs.dispatch(station, job, job.moves, job.skip + step);
    }

    state.show(station);
  };

  const wanted = stood ? kinematics.forward(stood) : null;
  const until = setTimeout(resume, ARRIVE);
  const settle = to.listen((each) => {
    if (each.type !== 'telemetry') {
      return;
    }

    const there =
      !each.target ||
      !wanted ||
      Math.hypot(
        each.pad.at.x - wanted.x,
        each.pad.at.y - wanted.y,
        each.pad.at.z - wanted.z
      ) < CLOSE;

    if (there) {
      clearTimeout(until);
      resume();
    }
  });

  station.dialling = {
    link: to,
    stop: () => {
      clearTimeout(until);
      settle();
    },
  };
};

export { arrive };
