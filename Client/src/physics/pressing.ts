import type { World } from './types';

/** Whether the pad touches case `target`, in the world as a body of its own. */
const pressing = ({
  world: { model, data, cases, pad },
  target,
}: {
  world: World;
  target: string;
}) => {
  const aimed = [...cases].find(([, { id }]) => {
    return id === target;
  })?.[0];

  if (aimed === undefined || !data.ncon) {
    return false;
  }

  const list = data.contact;
  const found = Array.from({ length: data.ncon }, (_unused, index) => {
    const contact = list.get(index)!;
    const geoms = [contact.geom1, contact.geom2];

    contact.delete();

    return geoms;
  }).some((geoms) => {
    return (
      geoms.includes(aimed) &&
      geoms.some((geom) => {
        return model.geom_bodyid[geom] === pad;
      })
    );
  });

  list.delete();

  return found;
};

export { pressing };
