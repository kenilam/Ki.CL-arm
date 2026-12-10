import robot from 'arm/model/arm/robot.xml?raw';
import type { Box } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { TICK } from 'arm/controller/constants';

import { DIRECTIONS } from './fan';
import { geom } from './geom';
import { mujoco } from './mujoco';
import type { World } from './types';

const build = ({
  boxes,
  from,
}: {
  boxes: Box[];
  from: World | null;
}): World => {
  const names = boxes.map((_box, index) => {
    return `obstacle-${index}`;
  });
  const model = mujoco.MjModel.from_xml_string(
    robot.replace(
      '</worldbody>',
      `${boxes
        .map((box, index) => {
          return geom({ box, name: names[index] });
        })
        .join('')}</worldbody>`
    )
  );
  const data = new mujoco.MjData(model);

  model.opt.timestep = TICK;

  if (from) {
    data.qpos.set(from.data.qpos);
    data.qvel.set(from.data.qvel);
    data.ctrl.set(from.data.ctrl);
    from.hits.geoms.delete();
    from.hits.distances.delete();
    from.data.delete();
    from.model.delete();
  }

  mujoco.mj_forward(model, data);

  return {
    model,
    data,
    obstacles: new Map(
      boxes.map(({ id }, index) => {
        return [
          mujoco.mj_name2id(
            model,
            mujoco.mjtObj.mjOBJ_GEOM.value,
            names[index]
          ),
          id,
        ];
      })
    ),
    sites: arm.MODEL.sensors.map(({ id }) => {
      return mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_SITE.value, id);
    }),
    lead: Array.from({ length: model.nu }, (_unused, index) => {
      return (
        -model.actuator_biasprm[index * 10 + 2] /
        model.actuator_gainprm[index * 10]
      );
    }),
    hits: {
      geoms: new mujoco.IntBuffer(DIRECTIONS.length),
      distances: new mujoco.DoubleBuffer(DIRECTIONS.length),
    },
  };
};

export { build };
