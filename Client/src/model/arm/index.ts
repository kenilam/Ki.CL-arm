import type { Joints } from 'arm/protocol';

import description from 'arm/model/arm/description.json';
import type { Description } from 'arm/model/description';

const MODEL = description as Description;

const values = ({ yaw, shoulder, elbow, wrist, roll }: Joints) => {
  return [yaw, shoulder, elbow, wrist, roll];
};

const joints = ({
  values: [yaw, shoulder, elbow, wrist, roll],
  grip,
}: {
  values: number[];
  grip: number;
}): Joints => {
  return { yaw, shoulder, elbow, wrist, roll, grip };
};

export { MODEL, joints, values };
