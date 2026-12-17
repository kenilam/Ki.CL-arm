import { RANGE } from 'arm/controller/constants';
import * as arm from 'arm/model/arm';
import { mujoco, type World } from 'arm/physics';
import { GROUPS } from 'arm/physics/constants';

import { DIRECTIONS } from './fan';

const SEEN = [0, 1, 2, 3, 4, 5].map((group) => {
  return Number(group === GROUPS.obstacles || group === GROUPS.walkers);
});

const look = ({ model, data, obstacles }: World) => {
  const hits = {
    geoms: new mujoco.IntBuffer(DIRECTIONS.length),
    distances: new mujoco.DoubleBuffer(DIRECTIONS.length),
  };
  const sight = arm.MODEL.sensors.map(({ id }) => {
    const site = mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_SITE.value, id);
    const axes = data.site_xmat.subarray(site * 9, site * 9 + 9);

    mujoco.mj_multiRay(
      model,
      data,
      Array.from(data.site_xpos.subarray(site * 3, site * 3 + 3)),
      DIRECTIONS.flatMap(([x, y, z]) => {
        return [0, 3, 6].map((row) => {
          return axes[row] * x + axes[row + 1] * y + axes[row + 2] * z;
        });
      }),
      SEEN,
      true,
      -1,
      hits.geoms,
      hits.distances,
      null,
      DIRECTIONS.length,
      RANGE
    );

    const geoms: Int32Array = hits.geoms.GetView();
    const distances: Float64Array = hits.distances.GetView();
    const met = [...geoms.keys()].filter((ray) => {
      return geoms[ray] >= 0;
    });

    return {
      distance: Math.min(
        ...met.map((ray) => {
          return distances[ray];
        })
      ),
      // A ray that meets nothing reads as far as the sensor sees, as a real proximity sensor's does (D268).
      distances: Array.from(geoms, (geom, ray) => {
        return geom < 0 ? RANGE : distances[ray];
      }),
      seen: [
        ...new Set(
          met.map((ray) => {
            return obstacles.get(geoms[ray]) ?? '';
          })
        ),
      ],
    };
  });

  hits.geoms.delete();
  hits.distances.delete();

  return sight;
};

export { look };
