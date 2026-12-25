
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-for-civictrack";
  process.env.NODE_ENV = "test";

mongoServer = await MongoMemoryServer.create();

await mongoose.connect(mongoServer.getUri(), {
  runtimeAdapters: {
    os: require("os")
  }
});
}, 60000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
      await collection.deleteMany({});
    }
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});
