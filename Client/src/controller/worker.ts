// Protocol
import type { Command, Report, Solids } from 'arm/protocol';

// Partials
import type { Controller } from './controller';

/** What reaches the worker besides commands: its own boot, each tick of the hub's clock, and what stands round the arm. */
type Inbound =
  | Command
  | { type: 'boot'; arm: string }
  | { type: 'tick'; steps: number }
  | { type: 'solids'; solids: Solids };

/** The worker's side of a message: `postMessage` here takes no target origin. */
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Inbound>) => void) | null;
  postMessage: (message: Report[]) => void;
};

// Imported once the handler is set: MuJoCo loads with a top-level await, and a module worker drops the messages that come before its own top level has run.
const loaded = import('./controller');

let controller: Controller | null = null;

// Every tick is answered, with the reports since the last and the arm's telemetry: the hub waits for every arm's answer before its next tick.
const tick = (steps: number) => {
  if (!controller) {
    scope.postMessage([]);

    return;
  }

  for (let step = 0; step < steps; step += 1) {
    controller.tick();
  }

  scope.postMessage([...controller.drain(), controller.telemetry()]);
};

scope.onmessage = ({ data }) => {
  loaded.then(({ create }) => {
    switch (data.type) {
      case 'boot':
        controller = create({ arm: data.arm });

        return;
      case 'tick':
        tick(data.steps);

        return;
      case 'solids':
        controller?.solids(data.solids);

        return;
      default:
        controller?.command(data);
    }
  });
};
