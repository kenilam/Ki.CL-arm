import type { MainModule } from '@mujoco/mujoco';

const FILE = '/robot.xml';

const convert = ({ mujoco, urdf }: { mujoco: MainModule; urdf: string }) => {
  const model = mujoco.MjModel.from_xml_string(
    urdf.replace(
      /<robot([^>]*)>/,
      '<robot$1><mujoco><compiler discardvisual="true" fusestatic="false"/></mujoco>'
    )
  );

  try {
    mujoco.mj_saveLastXML(FILE, model);

    return mujoco.FS.readFile(FILE, { encoding: 'utf8' });
  } finally {
    model.delete();
    mujoco.FS.unlink(FILE);
  }
};

export { convert };
