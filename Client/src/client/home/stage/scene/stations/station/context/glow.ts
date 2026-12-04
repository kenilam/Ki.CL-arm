import type { Target } from 'arm/hub';

const queued = ({ id, targets }: { id: string; targets: Target[] }) => {
  return targets.some(({ queue }) => {
    return queue.includes(id);
  })
    ? 'queued'
    : 'none';
};

export { queued };
