import express from 'express';
import Tree from '../models/Tree.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get user's forest
router.get('/user', protect, async (req, res) => {
    try {
        const trees = await Tree.find({ user: req.user._id }).sort({ plantedAt: -1 });

        // Calculate total stats
        const totalCO2 = trees.reduce((acc, tree) => acc + tree.co2Offset, 0);

        res.json({
            trees,
            stats: {
                totalTrees: trees.length,
                totalCO2
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get global stats
router.get('/stats', async (req, res) => {
    try {
        const totalTrees = await Tree.countDocuments();
        // Aggregate total CO2
        const stats = await Tree.aggregate([
            {
                $group: {
                    _id: null,
                    totalCO2: { $sum: "$co2Offset" }
                }
            }
        ]);

        res.json({
            totalTrees,
            totalCO2: stats[0]?.totalCO2 || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
