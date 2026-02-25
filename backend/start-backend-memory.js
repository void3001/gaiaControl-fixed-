import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function start() {
    console.log('🚀 Initializing In-Memory MongoDB...');
    const mongod = await MongoMemoryServer.create({
        instance: {
            port: 27017, // Try to stick to default port so frontend config doesn't need changing
        }
    });

    const uri = mongod.getUri();
    console.log(`✅ MongoDB Memory Server running at: ${uri}`);

    process.env.MONGODB_URI = uri;
    // process.env.PORT = 5000; // Keep default port

    console.log('🔄 Starting Backend Server...');

    // Import server.js dynamically
    try {
        await import('./server.js');
    } catch (e) {
        console.error('Failed to start server:', e);
        await mongod.stop();
        process.exit(1);
    }
}

start();
