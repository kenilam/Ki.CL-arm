import { mujoco, type World } from 'arm/physics';

const inventory = ({ model }: World) => {
  const { mjtGeom, mjtObj } = mujoco;
  const geoms = (kind: { value: number }) => {
    return Array.from<number>(model.geom_type).filter((type) => {
      return type === kind.value;
    }).length;
  };

  return {
    bodies: model.nbody,
    joints: model.njnt,
    motors: model.nu,
    welds: model.neq,
    sites: model.nsite,
    moved: model.nmocap,
    meshes: model.nmesh,
    geoms: {
      plane: geoms(mjtGeom.mjGEOM_PLANE),
      box: geoms(mjtGeom.mjGEOM_BOX),
      capsule: geoms(mjtGeom.mjGEOM_CAPSULE),
      cylinder: geoms(mjtGeom.mjGEOM_CYLINDER),
      mesh: geoms(mjtGeom.mjGEOM_MESH),
    },
    gravcomp: Array.from<number>(model.body_gravcomp).filter((share) => {
      return share > 0;
    }).length,
    gains: Object.fromEntries(
      Array.from({ length: model.nu }, (_unused, motor) => {
        return [
          mujoco.mj_id2name(model, mjtObj.mjOBJ_ACTUATOR.value, motor),
          {
            kp: model.actuator_gainprm[motor * 10],
            kv: -model.actuator_biasprm[motor * 10 + 2],
          },
        ];
      })
    ),
  };
};

export { inventory };
