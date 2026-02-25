import { MongoMemoryServer } from 'mongodb-memory-server';

try {
    const mongod = await MongoMemoryServer.create();
    console.log(`URI: ${mongod.getUri()}`);
    await mongod.stop();
    console.log('Success');
} catch (e) {
    console.error(e);
}
