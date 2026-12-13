import { after, before, beforeEach } from 'node:test';

import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';

import { Slots } from './model.js';

/** A real mongod for a test file, its indexes built, with no slot held before each test. */
export const database = () => {
  const server = { mongod: undefined as MongoMemoryServer | undefined };

  before(async () => {
    server.mongod = await MongoMemoryServer.create();
    await mongoose.connect(server.mongod.getUri());
    await Slots.init();
  });

  beforeEach(async () => {
    await Slots.deleteMany({});
  });

  after(async () => {
    await mongoose.disconnect();
    await server.mongod?.stop();
  });
};
