import type { World } from './types';

/**
 * What the arm, or the case it carries, touches that it shouldn't (D173):
 * each contact by what it touches, with the obstacle that is, if any. The pad may touch the case it carries and `target`, the case it
 * takes or sets down, whether the world has it as a body of its own or
 * shows it on a spare once another world holds it (D178). With a target, the carried case may touch the pile it
 * leaves or comes down on: cases, pallets and belts, never an obstacle. Cases
 * resting on each other and on what stands round them are none of the arm's
 * business.
 */
const touches = ({
  world: { model, data, cases, obstacles, pad, spares, shown },
  target,
}: {
  world: World;
  target: string | null;
}) => {
  if (!data.ncon) {
    return [];
  }

  const root = model.body_rootid[pad];
  const carried =
    [...cases].find(([, { weld }]) => {
      return data.eq_active[weld];
    })?.[0] ?? -1;
  const shows = target === null ? undefined : shown.get(target);
  const aimed =
    [...cases].find(([, { id }]) => {
      return id === target;
    })?.[0] ?? (shows === undefined ? -1 : spares[shows].geom);
  const kind = (geom: number) => {
    const body = model.geom_bodyid[geom];

    if (body === pad) {
      return 'pad';
    }

    if (model.body_rootid[body] === root) {
      return 'arm';
    }

    if (geom === carried) {
      return 'carried';
    }

    return obstacles.has(geom) ? 'obstacle' : 'pile';
  };
  const list = data.contact;
  const contacts = Array.from({ length: data.ncon }, (_unused, index) => {
    const contact = list.get(index)!;
    const geoms = [contact.geom1, contact.geom2];

    contact.delete();

    return geoms;
  });

  list.delete();

  const forbidden = contacts.filter((geoms) => {
    const kinds = geoms.map(kind);

    if (
      !kinds.some((each) => {
        return each === 'pad' || each === 'arm' || each === 'carried';
      })
    ) {
      return false;
    }

    if (
      kinds.includes('pad') &&
      (kinds.includes('carried') || geoms.includes(aimed))
    ) {
      return false;
    }

    return !(
      target !== null &&
      kinds.includes('carried') &&
      kinds.includes('pile')
    );
  });

  return forbidden.map((geoms) => {
    const touched =
      geoms.find((geom) => {
        return kind(geom) === 'obstacle' || kind(geom) === 'pile';
      }) ?? geoms[1];

    return { touched, obstacle: obstacles.get(touched) ?? null };
  });
};

export { touches };
