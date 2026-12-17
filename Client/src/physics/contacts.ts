import type { World } from './types';

/** What one side of a contact is (D282). */
type Side =
  | { kind: 'pad' | 'arm' | 'carried' | 'goal' | 'pile' }
  | { kind: 'obstacle' | 'walker'; id: string };

/**
 * Every contact in the world, each side by its geom and what it is (D282):
 * the pad, another link of the arm, the case the pad carries, `goal`, the
 * case the arm takes or sets down, whether the world has it as a body of its
 * own or shows it on a spare once another world holds it (D178), an
 * obstacle, a person walking, or the pile: cases, pallets, belts and the
 * floor.
 */
const contacts = ({
  world: {
    model,
    data,
    cases,
    obstacles,
    pad,
    spares,
    shown,
    walkers,
    walking,
  },
  goal,
}: {
  world: World;
  goal: string | null;
}) => {
  if (!data.ncon) {
    return [];
  }

  const root = model.body_rootid[pad];
  const carried =
    [...cases].find(([, { weld }]) => {
      return data.eq_active[weld];
    })?.[0] ?? -1;
  const shows = goal === null ? undefined : shown.get(goal);
  const aimed =
    [...cases].find(([, { id }]) => {
      return id === goal;
    })?.[0] ?? (shows === undefined ? -1 : spares[shows].geom);
  const people = new Map(
    [...walking].map(([id, { index }]) => {
      return [walkers[index].geom, id];
    })
  );
  const side = (geom: number): Side => {
    const body = model.geom_bodyid[geom];

    if (body === pad) {
      return { kind: 'pad' };
    }

    if (model.body_rootid[body] === root) {
      return { kind: 'arm' };
    }

    if (geom === carried) {
      return { kind: 'carried' };
    }

    if (geom === aimed) {
      return { kind: 'goal' };
    }

    const person = people.get(geom);

    if (person !== undefined) {
      return { kind: 'walker', id: person };
    }

    const obstacle = obstacles.get(geom);

    return obstacle === undefined
      ? { kind: 'pile' }
      : { kind: 'obstacle', id: obstacle };
  };
  const list = data.contact;
  const met = Array.from({ length: data.ncon }, (_unused, index) => {
    const contact = list.get(index)!;
    const geoms = [contact.geom1, contact.geom2];

    contact.delete();

    return geoms.map((geom) => {
      return { geom, side: side(geom) };
    });
  });

  list.delete();

  return met;
};

export { contacts };
export type { Side };
