const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillswap';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return { conn, usingMemoryServer: false };
  } catch (err) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[MongoDB] Connection failed:', err.message);
      throw err;
    }

    console.warn(`[MongoDB] Could not connect to ${uri} (${err.message}).`);
    console.log('[MongoDB] Starting embedded in-memory MongoDB server for local development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        instance: { dbName: 'skillswap' },
      });
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`[MongoDB] Embedded server connected: ${conn.connection.host}/${conn.connection.name}`);
      return { conn, usingMemoryServer: true };
    } catch (memErr) {
      console.error('[MongoDB] Failed to start embedded MongoDB server:', memErr.message);
      console.error(
        '[MongoDB] Please install/start MongoDB locally or set a MongoDB Atlas MONGO_URI in server/.env.'
      );
      throw memErr;
    }
  }
};

const stopMemoryServer = async () => {
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = connectDB;
module.exports.stopMemoryServer = stopMemoryServer;
