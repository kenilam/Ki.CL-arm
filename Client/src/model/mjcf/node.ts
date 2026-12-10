type Node = Record<string, unknown>;

const tagOf = (node: Node) => {
  return Object.keys(node).find((key) => {
    return key !== ':@';
  })!;
};

const childrenOf = (node: Node) => {
  return node[tagOf(node)] as Node[];
};

const attributesOf = (node: Node) => {
  return (node[':@'] ?? {}) as Record<string, string>;
};

export { attributesOf, childrenOf, tagOf };
export type { Node };
