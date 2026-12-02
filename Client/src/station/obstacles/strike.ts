import * as body from 'arm/model/body';
import * as state from 'arm/station/state';

/**
 * Whether an obstacle stands in the arm as it is posed now, with what it
 * holds. Going from clear to struck sets the alarm off; going back clears
 * it, unless the arm is halted for another reason.
 */
const strike = (station: state.Station) => {
  const { holding, telemetry } = station;

  if (!telemetry) {
    return;
  }

  const carried = holding
    ? {
        size: holding.size,
        yaw: 0,
        offset: { x: 0, y: -holding.size[1] / 2, z: 0 },
      }
    : undefined;
  const now = body
    .hitting(telemetry.joints, carried, station.catalogue)
    .map(({ id }) => {
      return id;
    });
  const was = station.struck;

  if (now.join() === was.join()) {
    return;
  }

  station.struck = now;
  state.say(station, { type: 'struck', obstacles: now });

  if (now.length && !was.length) {
    state.say(station, { type: 'alarm' });
    state.note(
      station,
      `struck by ${now.join(', ')}`,
      'error',
      'move it clear'
    );
  } else if (!now.length && was.length) {
    state.note(station, 'clear again', 'confirm', 'carrying on');

    if (!station.halted) {
      state.say(station, { type: 'calm' });
    }
  }
};

export { strike };
