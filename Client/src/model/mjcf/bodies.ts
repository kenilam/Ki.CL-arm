import type { Description } from 'arm/model/description';

import { attributesOf, childrenOf, type Node, tagOf } from './node';

const bodies = ({
  description: { sensors },
  node,
}: {
  description: Pick<Description, 'sensors'>;
  node: Node;
}) => {
  const children = childrenOf(node);
  const name = attributesOf(node).name;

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
  children
    .filter((child) => {
      return tagOf(child) === 'body';
    })
    .forEach((child) => {
      bodies({ description: { sensors }, node: child });
    });
};

export { bodies };
