import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import RedisMock from "ioredis-mock";
import { setRedisClient } from "../src/config/redis";

let mongoServer: MongoMemoryServer;

// Inject Redis mock before any tests run
const redisMock = new RedisMock();
setRedisClient(redisMock as never);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  await redisMock.quit();
});

afterEach(async () => {
  // Clear all collections between tests
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
  // Clear Redis mock
  await redisMock.flushall();
});
