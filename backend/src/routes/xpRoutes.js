import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Add XP to user
router.post('/add', protect, async (req, res) => {
    try {
        const { points } = req.body;
        const user = await User.findById(req.user._id);

        const oldLevel = user.level;
        user.xp += points;
        user.level = user.calculateLevel();
        await user.save();

        const leveledUp = oldLevel !== user.level;

        res.json({
            xp: user.xp,
            level: user.level,
            leveledUp,
            oldLevel,
            newLevel: user.level
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Record a scanned item and award XP
router.post('/scan', protect, async (req, res) => {
    try {
        const { itemName, estimatedValue, co2Impact, image } = req.body;
        const user = await User.findById(req.user._id);

        // Check for daily reset
        const now = new Date();
        const lastReset = new Date(user.lastDailyReset);

        if (now.getDate() !== lastReset.getDate() || now.getMonth() !== lastReset.getMonth()) {
            user.dailyListingsCount = 0;
            user.dailyScanCount = 0;
            user.lastDailyReset = now;
        }

        // Add scanned item to history
        user.scannedItems.push({
            itemName,
            estimatedValue,
            co2Impact,
            image,
            isListed: false
        });

        // Award XP
        const oldLevel = user.level;
        user.xp += 10; // +10 XP per scan

        // Handle Daily Challenge: "Recycling Rookie" (Scan 3 items)
        user.dailyScanCount = (user.dailyScanCount || 0) + 1;
        let challengeCompleted = false;

        if (user.dailyScanCount === 3) {
            user.xp += 50; // Bonus XP
            challengeCompleted = true; // "Recycling Rookie" completed
        }

        user.level = user.calculateLevel();
        await user.save();

        const leveledUp = oldLevel !== user.level;

        // Get the newly added scan item (last item in array)
        const newScanItem = user.scannedItems[user.scannedItems.length - 1];

        res.json({
            xp: user.xp,
            level: user.level,
            leveledUp,
            challengeCompleted,
            dailyScanCount: user.dailyScanCount,
            oldLevel,
            newLevel: user.level,
            totalScanned: user.scannedItems.length,
            // Include the scan item details for frontend state update
            _id: newScanItem._id,
            scanId: newScanItem._id,
            itemName: newScanItem.itemName,
            estimatedValue: newScanItem.estimatedValue,
            co2Impact: newScanItem.co2Impact,
            image: newScanItem.image,
            isListed: newScanItem.isListed,
            scannedAt: newScanItem.scannedAt
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get scan history
router.get('/history', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        // Return scanned items sorted by newest first
        const history = user.scannedItems.sort((a, b) => new Date(b.scannedAt) - new Date(a.scannedAt));
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a scanned item
router.delete('/history/:itemId', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Filter out the item to delete
        user.scannedItems = user.scannedItems.filter(
            (item) => item._id.toString() !== req.params.itemId
        );

        await user.save();
        res.json({ message: 'Item removed from history' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Toggle listing status for an item
router.put('/list/:itemId', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const item = user.scannedItems.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        item.isListed = !item.isListed;
        await user.save();

        res.json({
            message: item.isListed ? 'Item listed for sale' : 'Item removed from listing',
            isListed: item.isListed,
            itemId: item._id
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
    try {
        const topUsers = await User.find()
            .select('username xp level')
            .sort({ xp: -1 })
            .limit(10);

        res.json(topUsers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
