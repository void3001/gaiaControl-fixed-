import express from 'express';
import Order from '../models/Order.js';
import Listing from '../models/Listing.js';
import Tree from '../models/Tree.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create new order (Buy Item)
router.post('/', protect, async (req, res) => {
    try {
        const { listingId } = req.body;

        // 1. Verify Listing
        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        if (listing.status !== 'active') {
            return res.status(400).json({ message: 'Item is no longer available' });
        }

        const buyer = await User.findById(req.user._id);
        const seller = await User.findById(listing.seller);

        // Prevent self-buying (optional, strictly speaking good for logic but annoying for testing)
        if (buyer._id.equals(seller._id)) {
            return res.status(400).json({ message: 'You cannot buy your own item' });
        }

        // 2. Create Order
        const order = await Order.create({
            buyer: buyer._id,
            seller: seller._id,
            listing: listing._id,
            amount: listing.price, // Assuming simple currency
            status: 'completed',
            treePlanted: true
        });

        // 3. Update Listing Status
        listing.status = 'sold';
        await listing.save();

        // 4. Create Tree for Buyer
        // Random Tree Type
        const treeTypes = ['Oak', 'Pine', 'Maple', 'Cedar', 'Birch'];
        const randomType = treeTypes[Math.floor(Math.random() * treeTypes.length)];

        const tree = await Tree.create({
            user: buyer._id,
            orderId: order._id,
            type: randomType,
            co2Offset: 25, // Fixed for now
            status: 'sapling'
        });

        // 5. Award XP / gamification
        buyer.xp += 100; // Big reward for buying/planting
        seller.xp += 50; // Reward for selling

        // Check for level ups (simplified duplication of logic for now, ideally moved to model method)
        buyer.level = buyer.calculateLevel ? buyer.calculateLevel() : buyer.level;

        await buyer.save();
        await seller.save();

        res.status(201).json({
            message: 'Order successful! Tree planted 🌱',
            order,
            tree,
            xp: buyer.xp
        });

    } catch (error) {
        console.error('Order Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Get current user's purchases
router.get('/my-purchases', protect, async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id, status: 'completed' })
            .populate({
                path: 'listing',
                select: 'title price image co2Saved description'
            })
            .sort({ createdAt: -1 });

        // Also fetch trees planted by this user for the count
        const trees = await Tree.find({ user: req.user._id });

        // Build enriched response with tree info per order
        const purchases = await Promise.all(orders.map(async (order) => {
            const tree = await Tree.findOne({ orderId: order._id });
            return {
                _id: order._id,
                title: order.listing?.title || 'Unknown Item',
                price: order.amount,
                image: order.listing?.image || '',
                co2Saved: order.listing?.co2Saved || 0,
                description: order.listing?.description || '',
                treePlanted: tree ? { type: tree.type, status: tree.status } : null,
                purchasedAt: order.createdAt
            };
        }));

        res.json({
            purchases,
            treesPlanted: trees.length
        });
    } catch (error) {
        console.error('Fetch purchases error:', error);
        res.status(500).json({ message: error.message });
    }
});

export default router;
