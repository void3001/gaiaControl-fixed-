import express from 'express';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import Message from '../models/Message.js'; // Import Message for cleanup
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all active listings
router.get('/', async (req, res) => {
    try {
        const listings = await Listing.find({ status: 'active' })
            .populate('seller', 'username level xp') // Get seller details
            .sort({ createdAt: -1 });
        res.json(listings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new listing from a scanned item
router.post('/', protect, async (req, res) => {
    try {
        const { scanId, title, price, description } = req.body;
        const user = await User.findById(req.user._id);

        // Find the scanned item in user's history
        const scannedItem = user.scannedItems.id(scanId);
        if (!scannedItem) {
            return res.status(404).json({ message: 'Scanned item not found' });
        }

        if (scannedItem.isListed) {
            return res.status(400).json({ message: 'Item is already listed' });
        }

        // Create the public listing
        const listing = await Listing.create({
            seller: user._id,
            title: title || scannedItem.itemName,
            description: description || `Eco-friendly ${scannedItem.itemName}`,
            price: price || scannedItem.estimatedValue,
            co2Saved: scannedItem.co2Impact,
            image: scannedItem.image,
            originalScanId: scannedItem._id
        });

        // Update user's scanned item status
        scannedItem.isListed = true;

        // Award XP for listing (+20 XP)
        const oldLevel = user.level;
        user.xp += 20;

        // Daily Assignment Logic: Listings
        const today = new Date();
        const lastReset = user.lastDailyReset ? new Date(user.lastDailyReset) : new Date(0);
        const isSameDay = today.toDateString() === lastReset.toDateString();

        if (!isSameDay) {
            user.dailyListingsCount = 0;
            user.lastDailyReset = today;
        }

        user.dailyListingsCount = (user.dailyListingsCount || 0) + 1;

        // Challenge: "Marketplace Mogul" - List 1 item
        const listingChallengeCompleted = user.dailyListingsCount === 1;
        if (listingChallengeCompleted) {
            user.xp += 50; // Bonus XP for daily assignment
        }

        user.level = user.calculateLevel();
        await user.save();

        const leveledUp = oldLevel !== user.level;

        res.status(201).json({
            listing,
            xp: user.xp,
            level: user.level,
            leveledUp,
            challengeCompleted: listingChallengeCompleted,
            message: 'Item listed successfully! +20 XP' + (listingChallengeCompleted ? ' +50 XP Bonus!' : '')
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a listing by Scan ID (Robust & Self-Healing by Gemini)
router.delete('/by-scan/:scanId', protect, async (req, res) => {
    try {
        const { scanId } = req.params;

        // 1. Try to find the listing
        const listing = await Listing.findOne({ originalScanId: scanId });

        // 2. If listing exists, verify and delete it
        // 2. If listing exists, verify and delete it
        if (listing) {
            // Harden ownership check with explicit String conversion
            if (String(listing.seller) !== String(req.user._id)) {
                return res.status(401).json({ message: 'Not authorized to remove this listing' });
            }

            // CLEANUP: Delete associated chats
            // Room format: chat_{scanId}_{buyerId}
            await Message.deleteMany({ room: new RegExp(`chat_${scanId}_`) });
            console.log(`[DELETE] Removed chats for scanId ${scanId}`);

            await listing.deleteOne();
        } else {
            // Listing doesn't exist (Zombie state), but we proceed to fix the User state
            console.log(`[DELETE] Legacy/Zombie listing correction for scanId ${scanId}`);

            // Even if listing is missing, clean up any orphan chats
            await Message.deleteMany({ room: new RegExp(`chat_${scanId}_`) });
        }

        // 3. Always ensure the User's scanned item is set to isListed: false
        const user = await User.findById(req.user._id);
        const scannedItem = user.scannedItems.id(scanId);

        if (scannedItem) {
            scannedItem.isListed = false; // Reset status
            await user.save();
        }

        res.json({ message: 'Listing removed (or state corrected) successfully', scanId });

    } catch (error) {
        console.error('[DELETE] Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Delete a listing (Remove from sale) - Keep existing for direct ID access if needed
router.delete('/:id', protect, async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        // Check ownership
        // Check ownership
        if (String(listing.seller) !== String(req.user._id)) {
            return res.status(401).json({ message: 'Not authorized to remove this listing' });
        }

        const originalScanId = listing.originalScanId;

        // CLEANUP: Delete associated chats
        if (originalScanId) {
            await Message.deleteMany({ room: new RegExp(`chat_${originalScanId}_`) });
        }

        // Remove the listing
        await listing.deleteOne();

        // Update user's scanned item status to NOT listed
        const user = await User.findById(req.user._id);
        const scannedItem = user.scannedItems.id(originalScanId);

        if (scannedItem) {
            scannedItem.isListed = false;
            await user.save();
        }

        res.json({ message: 'Listing removed successfully', scanId: originalScanId });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
