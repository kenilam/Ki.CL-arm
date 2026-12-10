import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import loadMujoco from '@mujoco/mujoco';

import * as joints from 'arm/model/description/joints';
import * as parse from 'arm/model/description/parse';
import * as folders from 'arm/model/folders';
import { write } from 'arm/model/mjcf';

const mujoco = await loadMujoco();

describe('every arm model in MuJoCo', () => {
  folders.names().forEach((name) => {
    describe(name, () => {
      const urdf = folders.read({ name, file: 'robot.urdf' });
      const sidecar = JSON.parse(
        folders.read({ name, file: 'sidecar.json' })
      ) as parse.Sidecar;
      const description = parse.read({ urdf, sidecar });
      const xml = folders.read({ name, file: 'robot.xml' });
      const movable = joints.movable({ description });
      const loaded = () => {
        const model = mujoco.MjModel.from_xml_string(xml);
        const data = new mujoco.MjData(model);

        model.opt.disableflags |= mujoco.mjtDisableBit.mjDSBL_CONTACT.value;

        return { model, data };
      };
      const pose = movable.map(({ limit }) => {
        return limit?.lower !== undefined && limit.upper !== undefined
          ? (limit.lower + limit.upper) / 2
          : 0;
      });

      it('has a robot.xml made from its URDF and sidecar (run make describe)', () => {
        assert.equal(
          xml,
          write({ actuators: sidecar.actuators, description, mujoco, urdf })
        );
      });

      it('has a motor for every moving joint and a site for every sensor', () => {
        const { model, data } = loaded();

        assert.equal(model.nu, movable.length);
        assert.equal(model.nsite, description.sensors.length);
        data.delete();
        model.delete();
      });

      movable.forEach((joint, index) => {
        it(`holds a pose under gravity and settles ${joint.name} on a 0.1 rad step within half a second`, () => {
          const { model, data } = loaded();
          const steps = Math.round(0.5 / model.opt.timestep);

          pose.forEach((value, each) => {
            data.qpos[each] = value;
            data.ctrl[each] = value;
          });
          mujoco.mj_forward(model, data);
          data.ctrl[index] = pose[index] + 0.1;

          for (let step = 0; step < steps; step += 1) {
            mujoco.mj_step(model, data);
          }

          pose.forEach((value, each) => {
            const goal = each === index ? value + 0.1 : value;

            assert.ok(
              Math.abs(data.qpos[each] - goal) < 1e-3,
              `${movable[each].name} is ${data.qpos[each] - goal} rad off`
            );
            assert.ok(Math.abs(data.qvel[each]) < 1e-2);
          });
          data.delete();
          model.delete();
        });
      });
    });
  });
});
