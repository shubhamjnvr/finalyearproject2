/**
 * MongoDB Connection
 * Attempts local MongoDB first, falls back to in-memory MongoDB for development.
 */
import mongoose from 'mongoose';
import config from './env.js';

const connectDB = async () => {
  try {
    // Try connecting to configured MongoDB URI
    const conn = await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.log(`⚠️  Local MongoDB not available. Starting in-memory MongoDB...`);

    try {
      // Fallback to in-memory MongoDB for development
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();

      const conn = await mongoose.connect(uri);
      console.log(`✅ In-memory MongoDB connected: ${conn.connection.host}`);
      console.log(`📝 Note: Data will be lost on restart. Install MongoDB for persistence.`);

      // Auto-seed when using in-memory DB
      global.__MONGO_MEMORY_SERVER__ = mongod;
      global.__NEEDS_SEED__ = true;

      return conn;
    } catch (memError) {
      console.error(`❌ Failed to start in-memory MongoDB: ${memError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
