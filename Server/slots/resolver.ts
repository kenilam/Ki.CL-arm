import type { Context } from '@/schema.js';
import * as environment from '@/environment.js';
import * as errors from '@/errors.js';
import { startingWith } from '@/helpers/starting-with.js';
import { free } from './free.js';
import { reserve } from './reserve.js';
import { watch } from './watch.js';

const slots = environment.ARM_SLOTS;
const changes = watch({ slots, every: 10_000 });

const capacity = (count: number) => {
  return { id: 'arm', free: count, slots };
};

function requireOwner(context: Context): string {
  const owner = context.owner;

  if (!owner) {
    throw errors.Unauthenticated();
  }

  return owner;
}

const resolvers = {
  Query: {
    armCapacity: async (_: unknown, __: unknown, context: Context) => {
      requireOwner(context);

      return capacity(await free({ slots }));
    },
  },
  Mutation: {
    armFloorReserve: async (_: unknown, __: unknown, context: Context) => {
      const owner = requireOwner(context);

      return { id: await reserve({ userGUID: owner, slots }) };
    },
  },
  Subscription: {
    armCapacityChanged: {
      subscribe: (_: unknown, __: unknown, context: Context) => {
        requireOwner(context);

        return startingWith(changes(), async () => {
          return [await free({ slots })];
        });
      },
      resolve: (count: number) => {
        return capacity(count);
      },
    },
  },
};

export { resolvers };
