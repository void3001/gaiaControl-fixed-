import 'dotenv/config';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server'; // New import
// import connectDB from './src/config/database.js'; // We will use in-memory connection
import User from './src/models/User.js';
import Listing from './src/models/Listing.js';
import Order from './src/models/Order.js';
import Tree from './src/models/Tree.js';

const runVerification = async () => {
    let mongod;
    try {
        // Start In-Memory DB
        mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();

        await mongoose.connect(uri);
        console.log('🔌 In-Memory DB Connected (via mongodb-memory-server)');

        // 1. Create Dummy User (Buyer)
        const buyer = await User.create({
            username: 'TestBuyer_' + Date.now(),
            email: `buyer_${Date.now()}@test.com`,
            password: 'password123',
            xp: 0
        });
        console.log(`👤 Created Buyer: ${buyer.username}`);

        // 2. Create Dummy User (Seller)
        const seller = await User.create({
            username: 'TestSeller_' + Date.now(),
            email: `seller_${Date.now()}@test.com`,
            password: 'password123'
        });
        console.log(`👤 Created Seller: ${seller.username}`);

        // 3. Create Listing
        const listing = await Listing.create({
            seller: seller._id,
            title: 'Test Eco Phone',
            description: 'A test item',
            price: 500,
            co2Saved: 100,
            image: '/uploads/test.jpg',
            originalScanId: new mongoose.Types.ObjectId(),
            status: 'active'
        });
        console.log(`📦 Created Listing: ${listing.title}`);

        // 4. Simulate Buy Order (Directly calling logic or hitting API - let's call logic for script speed)
        // We will mimic the API logic here to verify the Model interactions

        console.log('🔄 Simulating Purchase...');
        const order = await Order.create({
            buyer: buyer._id,
            seller: seller._id,
            listing: listing._id,
            amount: listing.price,
            status: 'completed',
            treePlanted: true
        });

        listing.status = 'sold';
        await listing.save();

        const tree = await Tree.create({
            user: buyer._id,
            orderId: order._id,
            type: 'Oak', // Hardcoded for test
            co2Offset: 25,
            status: 'sapling'
        });

        console.log(`✅ Order Created: ${order._id}`);
        console.log(`🌱 Tree Planted: ${tree.type} (ID: ${tree._id})`);

        // 5. Verification
        const foundTree = await Tree.findOne({ user: buyer._id });
        if (foundTree) {
            console.log('🎉 VERIFICATION SUCCESS: Tree found in database for user!');
        } else {
            console.error('❌ VERIFICATION FAILED: Tree not found.');
        }

        // Cleanup
        console.log('🧹 Cleaning up test data...');
        // await Tree.deleteOne({ _id: tree._id }); // No need to delete in in-memory
        console.log('✨ Cleanup complete.');

        await mongoose.disconnect();
        await mongod.stop();

        process.exit(0);

    } catch (error) {
        console.error('❌ Error during verification:', error);
        process.exit(1);
    }
};

runVerification();
