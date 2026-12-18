import path from 'node:path';

const files = ({ folder, set }: { folder: string; set: string }) => {
  const root = path.join(folder, set);

  return {
    root,
    cells: (task: number) => {
      return path.join(root, 'cells', `${task}.json.gz`);
    },
    counts: (task: number) => {
      return path.join(root, 'counts', `${task}.json`);
    },
    scene: path.join(root, 'scene.xml'),
    index: path.join(root, 'index.json'),
  };
};

export { files };
