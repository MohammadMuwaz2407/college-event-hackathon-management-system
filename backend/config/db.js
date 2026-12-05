const mongoose = require('mongoose');

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college_portal';

async function connectDB() {
  try {
    console.log(`Connecting to MongoDB at: ${MONGO_URI}`);
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log('✅ Connected to MongoDB successfully.');
  } catch (err) {
    console.warn(`⚠️ Could not connect to local mongod at ${MONGO_URI}: ${err.message}`);
    console.log('🔄 Attempting fallback: Initializing embedded in-memory MongoDB server...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      console.log(`✅ Started embedded MongoMemoryServer at: ${uri}`);
      await mongoose.connect(uri);
      console.log('✅ Connected to embedded MongoDB successfully.');
    } catch (memErr) {
      console.error(
        '❌ Failed to start fallback MongoDB instance. Please ensure local MongoDB service is running on mongodb://127.0.0.1:27017/college_portal:',
        memErr.message
      );
      throw err;
    }
  }
}

module.exports = connectDB;
