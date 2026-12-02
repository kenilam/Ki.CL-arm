import * as state from 'arm/station/state';

/** Takes an arm as found: stopped and reset, then sent to rest once it has said where it is, since an arm that outlived the last hub would refuse a revision it has already had. */
const greet = (station: state.Station) => {
  station.telemetry = null;
  station.link.send({ type: 'stop', arm: station.id });
  station.link.send({ type: 'reset', arm: station.id });
  station.homing = true;
  state.say(station, { type: 'linked', where: station.link.where });
};

export { greet };
