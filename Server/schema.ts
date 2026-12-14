import { readFileSync } from 'node:fs';

import { makeExecutableSchema } from '@graphql-tools/schema';

import * as federation from './federation.js';
import { resolvers } from './slots/resolver.js';

export interface Context {
  /** The visitor, from the access token the api already checked. */
  owner: string | null;
}

export const typeDefs = readFileSync('Server/slots/schema.graphql', 'utf8');

const subgraph = federation.subgraph(typeDefs);

export const schema = makeExecutableSchema({
  typeDefs: [typeDefs, subgraph.typeDefs],
  resolvers: [resolvers, subgraph.resolvers],
});
