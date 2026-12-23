
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-for-civictrack";
  process.env.NODE_ENV = "test";

  console.log("1. Starting MongoDB...");
mongoServer = await MongoMemoryServer.create();
console.log("2. MongoDB started");

await mongoose.connect(mongoServer.getUri(), {
  runtimeAdapters: {
    os: require("os")
  }
});
console.log("3. Mongoose connected");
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
