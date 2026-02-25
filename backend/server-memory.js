import { MongoMemoryServer } from 'mongodb-memory-server';

console.log('🚀 Starting GaiaControl with In-Memory Database...');

// 1. Start In-Memory MongoDB
const mongod = await MongoMemoryServer.create({
    instance: {
        port: 27017, // Try to force default port if possible, or just let it pick random
        // dbName: 'gaiacontrol' // Optional
    }
});

const uri = mongod.getUri();
console.log(`🔌 In-Memory DB started at: ${uri}`);

// 2. Set Env Var to override .env
process.env.MONGODB_URI = uri;
process.env.PORT = 5001; // Avoid conflict with existing process on 5000

// 3. Import and Run the original Server
// Using dynamic import to ensure env var is set first
try {
    await import('./server.js');
    console.log('✅ Backend Server Loaded Successfully');
} catch (error) {
    console.error('❌ Failed to start server:', error);
    await mongod.stop();
    process.exit(1);
}
