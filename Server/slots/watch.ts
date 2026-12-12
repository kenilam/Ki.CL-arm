import { PubSub } from 'graphql-subscriptions';

import { free } from './free.js';

const CHANGED = 'CHANGED';

/**
 * Each call subscribes to the free slots as they change. One read every
 * `every` ms serves every subscriber of this instance, and only while there is one.
 */
export const watch = ({ slots, every }: { slots: number; every: number }) => {
  const pubsub = new PubSub<{ [CHANGED]: number }>();
  const polling = {
    listeners: 0,
    last: Number.NaN,
    timer: undefined as NodeJS.Timeout | undefined,
  };

  const poll = async () => {
    const count = await free({ slots });

    if (count === polling.last) {
      return;
    }

    polling.last = count;
    await pubsub.publish(CHANGED, count);
  };

  const leave = () => {
    polling.listeners -= 1;

    if (polling.listeners > 0) {
      return;
    }

    clearInterval(polling.timer);
    polling.timer = undefined;
    polling.last = Number.NaN;
  };

  return (): AsyncIterableIterator<number> => {
    const live = pubsub.asyncIterableIterator<number>(CHANGED);
    const subscribed = { left: false };

    polling.listeners += 1;
    polling.timer ??= setInterval(() => {
      poll().catch((error: Error) => {
        console.error(`[Slots] free slots not read: ${error.message}`);
      });
    }, every);

    const iterator: AsyncIterableIterator<number> = {
      next() {
        return live.next();
      },
      return() {
        if (!subscribed.left) {
          subscribed.left = true;
          leave();
        }

        return live.return();
      },
      throw(error?: unknown) {
        return live.throw(error);
      },
      [Symbol.asyncIterator]() {
        return iterator;
      },
    };

    return iterator;
  };
};
