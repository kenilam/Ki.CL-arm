import type { Point } from 'arm/protocol';

import type { Description, Vector } from 'arm/model/description';
import * as joints from 'arm/model/description/joints';

import * as matrix from './matrix';

// URDF is z up; the arm's frame is x across, y up, z out.
const toArm = ([x, y, z]: Vector): Point => {
  return { x: y, y: z, z: x };
};

const root = ({ description }: { description: Description }) => {
  const found = description.links.find(({ name }) => {
    return !description.joints.some(({ child }) => {
      return child === name;
    });
  });

  if (!found) {
    throw new Error(`${description.id} has no root link`);
  }

  return found.name;
};

const frames = ({
  description,
  values,
}: {
  description: Description;
  values: number[];
}) => {
  const angles = new Map(
    joints.movable({ description }).map(({ name }, index) => {
      return [name, values[index] ?? 0];
    })
  );
  const placed: Record<string, matrix.Matrix> = {
    [root({ description })]: matrix.IDENTITY,
  };
  const pending = [...description.joints];

  while (pending.length) {
    const next = pending.findIndex(({ parent }) => {
      return parent in placed;
    });

    if (next < 0) {
      throw new Error(`${description.id} has a joint its root doesn't reach`);
    }

    const [{ parent, child, origin, axis, name }] = pending.splice(next, 1);

    placed[child] = matrix.multiply(
      matrix.multiply(placed[parent], matrix.place(origin)),
      matrix.rotate({ axis, angle: angles.get(name) ?? 0 })
    );
  }

  return placed;
};

const pad = (posed: { description: Description; values: number[] }) => {
  const { link, xyz } = posed.description.tool;

  return toArm(matrix.apply({ matrix: frames(posed)[link], point: xyz }));
};

export { frames, pad, toArm };
