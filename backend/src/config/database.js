import mongoose from 'mongoose';

const connectDB = async () => {
  // First try the real MongoDB
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000, // Fail fast if MongoDB is not running
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return;
  } catch (error) {
    console.warn(`⚠️ Local MongoDB unavailable: ${error.message}`);
    console.log('🔄 Starting in-memory MongoDB server...');
  }

  // Fallback to in-memory MongoDB
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`✅ In-Memory MongoDB Connected: ${conn.connection.host}`);
    console.log('⚠️ Note: Data will not persist after server restart.');
  } catch (memError) {
    console.error(`❌ Failed to start in-memory MongoDB: ${memError.message}`);
    process.exit(1);
  }
};

export default connectDB;

