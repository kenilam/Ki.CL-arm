import type { Description } from 'arm/model/description';

import { attributesOf, childrenOf, type Node, tagOf } from './node';

const bodies = ({
  description: { sensors },
  node,
  parent,
  excludes,
}: {
  description: Pick<Description, 'sensors'>;
  node: Node;
  parent: string | null;
  excludes: Node[];
}) => {
  const children = childrenOf(node);
  const name = attributesOf(node).name;
  const inner = children.filter((child) => {
    return tagOf(child) === 'body';
  });

  node[':@'] = { ...attributesOf(node), gravcomp: '1' };
  children.push(
    ...sensors
      .filter(({ link }) => {
        return link === name;
      })
      .map(({ id, position, direction }) => {
        return {
          site: [],
          ':@': {
            name: id,
            pos: position.join(' '),
            zaxis: direction.join(' '),
          },
        };
      })
  );

  if (
    parent &&
    !children.some((child) => {
      return tagOf(child) === 'geom';
    })
  ) {
    excludes.push(
      ...inner.map((child) => {
        return {
          exclude: [],
          ':@': { body1: parent, body2: attributesOf(child).name },
        };
      })
    );
  }

  inner.forEach((child) => {
    bodies({ description: { sensors }, node: child, parent: name, excludes });
  });
};

export { bodies };
