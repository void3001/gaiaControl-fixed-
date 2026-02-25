import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user
        const user = await User.create({
            username,
            email,
            password
        });

        // Set session
        req.session.userId = user._id;

        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            xp: user.xp,
            level: user.level
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            // Update level based on current XP
            user.level = user.calculateLevel();
            await user.save();

            req.session.userId = user._id;

            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                xp: user.xp,
                level: user.level
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Logout user
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out' });
        }
        res.json({ message: 'Logged out successfully' });
    });
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.json(null);
        }

        const user = await User.findById(req.session.userId).select('-password');

        if (!user) {
            return res.json(null);
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
