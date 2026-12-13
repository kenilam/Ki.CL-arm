import { availableParallelism, totalmem } from 'node:os';
import { type EventLoopUtilization, performance } from 'node:perf_hooks';
import type { Worker } from 'node:worker_threads';

import type { Machine } from 'arm/hub';

/**
 * Reads the runner's machine since the last reading, for the floor's report
 * each second (D190). The process's CPU time counts every thread; each
 * thread's event loop says how much of the time it was busy: this one, the
 * hub's, and each arm's station in `threads`.
 */
export function machine({
  threads,
}: {
  threads: Map<string, Worker>;
}): () => Machine {
  const last = {
    at: performance.now(),
    cpu: process.cpuUsage(),
    hub: performance.eventLoopUtilization(),
    arms: new Map<Worker, EventLoopUtilization>(),
  };

  return () => {
    const at = performance.now();
    const cpu = process.cpuUsage();
    const cores = availableParallelism();
    const hub = performance.eventLoopUtilization();
    const arms = new Map(
      [...threads.values()].map((thread) => {
        return [thread, thread.performance.eventLoopUtilization()];
      })
    );
    const report = {
      cpu:
        (cpu.user - last.cpu.user + cpu.system - last.cpu.system) /
        1000 /
        (at - last.at) /
        cores,
      cores,
      hub: performance.eventLoopUtilization(hub, last.hub).utilization,
      arms: [...threads].map(([arm, thread]) => {
        const now = arms.get(thread)!;
        const since = last.arms.get(thread);

        return {
          arm,
          busy: (since
            ? thread.performance.eventLoopUtilization(now, since)
            : now
          ).utilization,
        };
      }),
      memory: process.memoryUsage.rss(),
      // With no container's limit, the machine's own memory.
      limit: process.constrainedMemory() || totalmem(),
    };

    Object.assign(last, { at, cpu, hub, arms });

    return report;
  };
}
