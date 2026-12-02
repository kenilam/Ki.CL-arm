import * as arm from 'arm/model/arm';

const box = arm.MODEL.links
  .find(({ name }) => {
    return name === arm.MODEL.tool.link;
  })
  ?.collision.find((shape) => {
    return shape.type === 'box';
  });

if (box?.type !== 'box') {
  throw new Error(`${arm.MODEL.id}'s tool link has no collision box`);
}

// The gripper's box round the pad, as the planner meets it with the hand pointing down.
const HOUSING = {
  half: [box.size[1] / 2, box.size[2] / 2] as [number, number],
  rise: arm.MODEL.tool.xyz[0] - (box.origin.xyz[0] - box.size[0] / 2),
};

export { HOUSING };
