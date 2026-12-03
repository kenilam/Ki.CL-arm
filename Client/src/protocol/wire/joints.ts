import * as Pb from './gen/kicl/arm/v1/arm_pb';

const joints = ({ yaw, shoulder, elbow, wrist, roll, grip }: Pb.Joints) => {
  return {
    yaw,
    shoulder,
    elbow,
    wrist,
    roll,
    grip,
  };
};

export { joints };
