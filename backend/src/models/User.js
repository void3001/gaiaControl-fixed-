import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    xp: {
        type: Number,
        default: 0
    },
    level: {
        type: String,
        default: 'Eco Novice I'
    },
    scannedItems: [{
        itemName: String,
        estimatedValue: Number,
        co2Impact: Number,
        image: {
            type: String,
            required: false,
            default: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=200'
        },
        isListed: {
            type: Boolean,
            default: false
        },
        scannedAt: {
            type: Date,
            default: Date.now
        }
    }],
    dailyListingsCount: {
        type: Number,
        default: 0
    },
    dailyScanCount: {
        type: Number,
        default: 0
    },
    lastDailyReset: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate level based on XP (50 Levels)
userSchema.methods.calculateLevel = function () {
    const xp = this.xp;
    const baseXP = 100; // XP needed per level

    // Calculate current level number (1-based)
    // 0-99 = Level 1, 100-199 = Level 2, etc.
    let levelNum = Math.floor(xp / baseXP) + 1;
    if (levelNum > 50) levelNum = 50;

    // Determine Rank Name based on Level Number
    const ranks = [
        { name: 'Eco Novice', max: 10 },
        { name: 'Nature Guardian', max: 20 },
        { name: 'Earth Protector', max: 30 },
        { name: 'Climate Champion', max: 40 },
        { name: 'Gaia Legend', max: 50 }
    ];

    let rankName = 'Eco Novice';
    let rankTier = 1;

    for (const rank of ranks) {
        if (levelNum <= rank.max) {
            rankName = rank.name;
            // Calculate Roman Numeral (I - X)
            // e.g. Level 11 -> 1, Level 12 -> 2
            rankTier = levelNum - (rank.max - 10);
            break;
        }
    }

    // Helper for Roman Numerals (1-10)
    const roman = (num) => {
        const lookup = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X' };
        return lookup[num] || 'I';
    };

    return `${rankName} ${roman(rankTier)}`;
};

const User = mongoose.model('User', userSchema);

export default User;
