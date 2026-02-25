import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import api from '../utils/api';
import { useSound } from './SoundContext';

const XPContext = createContext();

export const useXP = () => {
    const context = useContext(XPContext);
    if (!context) {
        throw new Error('useXP must be used within an XPProvider');
    }
    return context;
};

// Generate 50 Levels dynamically matching the backend logic
const generateLevels = () => {
    const levels = {};
    const ranks = [
        { name: 'Eco Novice', max: 10, color: 'bg-emerald-500' },
        { name: 'Nature Guardian', max: 20, color: 'bg-cyan-500' },
        { name: 'Earth Protector', max: 30, color: 'bg-blue-600' },
        { name: 'Climate Champion', max: 40, color: 'bg-violet-600' },
        { name: 'Gaia Legend', max: 50, color: 'bg-gradient-to-r from-fuchsia-500 to-rose-500' }
    ];

    const roman = (num) => {
        const lookup = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X' };
        return lookup[num] || 'I';
    };

    let previousLevelName = null;

    for (let i = 1; i <= 50; i++) {
        // Determine Rank
        let rankName = 'Eco Novice';
        let color = 'bg-gray-500';
        let rankMax = 10;

        for (const rank of ranks) {
            if (i <= rank.max) {
                rankName = rank.name;
                color = rank.color;
                rankMax = rank.max;
                break;
            }
        }

        const rankTier = i - (rankMax - 10);
        const levelName = `${rankName} ${roman(rankTier)}`;

        // Define Min/Max XP
        // Level 1: 0-99
        // Level 2: 100-199
        const min = (i - 1) * 100;
        const max = (i * 100) - 1;

        levels[levelName] = {
            min,
            max,
            color,
            next: null // Will fill in next loop or look ahead
        };

        if (previousLevelName) {
            levels[previousLevelName].next = levelName;
        }
        previousLevelName = levelName;
    }

    // Set last level to max infinity
    if (previousLevelName) {
        levels[previousLevelName].max = Infinity;
    }

    return levels;
};

const LEVELS = generateLevels();

export const XPProvider = ({ children }) => {
    const { user, updateUser } = useAuth();
    const { playXPGain } = useSound();
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [levelUpData, setLevelUpData] = useState(null);
    const [challenges, setChallenges] = useState([
        { id: 'scan_3', text: "Scan 3 Items", target: 3, current: 0, completed: false, xp: 50 },
        { id: 'start_listing', text: "Marketplace Mogul: List 1 Item", target: 1, current: 0, completed: false, xp: 50 },
        { id: 'reach_level_5', text: "Reach Level 5", target: 5, current: 0, completed: false, xp: 100 }
    ]);

    // Sync changes from backend user data
    // Sync daily challenge state from User object
    useEffect(() => {
        if (user) {
            setChallenges(prev => prev.map(c => {
                if (c.id === 'start_listing' && user.dailyListingsCount !== undefined) {
                    const newCurrent = user.dailyListingsCount;
                    return { ...c, current: newCurrent, completed: newCurrent >= c.target };
                }
                if (c.id === 'scan_3' && user.dailyScanCount !== undefined) {
                    const newCurrent = user.dailyScanCount;
                    return { ...c, current: newCurrent, completed: newCurrent >= c.target };
                }
                return c;
            }));
        }
    }, [user]);

    // Check for level challenge progress
    const checkLevelChallenge = useCallback((currentLevelName) => {
        // Parse level number from "Eco Novice I" format roughly
        // Simplified: Level 5 is roughly 400-500 XP or just manual check
        // For accurate tracking, we reuse the loop logic or store level number
        // Here we just increment 'reach_level_5' if XP suggests it.
        // Actually best to pass the level number.
        // For now, let's just use a simple state update wrapper
    }, []);

    const updateChallengeProgress = useCallback((id, increment = 1) => {
        setChallenges(prev => prev.map(c => {
            if (c.id === id && !c.completed) {
                const newCurrent = c.current + increment;
                const isComplete = newCurrent >= c.target;
                if (isComplete) {
                    // Auto-claim logic if desired, or let user claim
                    // For 'List Item', we often auto-complete
                    return { ...c, current: newCurrent, completed: true };
                }
                return { ...c, current: newCurrent };
            }
            return c;
        }));
    }, []);

    const claimChallengeReward = async (id) => {
        const challenge = challenges.find(c => c.id === id);
        if (challenge && !challenge.completed && challenge.current >= challenge.target) {
            await addXP(challenge.xp);
            setChallenges(prev => prev.map(c =>
                c.id === id ? { ...c, completed: true } : c
            ));
        }
    };

    const addXP = async (points = 10) => {
        try {
            const { data } = await api.post('/xp/add', { points });

            updateUser({ xp: data.xp, level: data.level });

            playXPGain();

            if (data.leveledUp) {
                setLevelUpData({
                    oldLevel: data.oldLevel,
                    newLevel: data.newLevel,
                });
                setShowLevelUp(true);
            }

            return data;
        } catch (error) {
            console.error('Error adding XP:', error);
            return null;
        }
    };

    const recordScan = async (itemName, estimatedValue, co2Impact, image) => {
        try {
            const { data } = await api.post('/xp/scan', {
                itemName,
                estimatedValue,
                co2Impact,
                image
            });

            updateUser({ xp: data.xp, level: data.level });

            playXPGain();

            if (data.leveledUp) {
                setLevelUpData({
                    oldLevel: data.oldLevel,
                    newLevel: data.newLevel,
                });
                setShowLevelUp(true);
            }

            // Update challenge progress
            updateChallengeProgress('scan_3', 1);

            return data;
        } catch (error) {
            console.error('Error recording scan:', error);
            return null;
        }
    };

    const listItem = async (itemId) => {
        try {
            const { data } = await api.put(`/xp/list/${itemId}`);
            // Check for potential XP rewards for listing (optional)
            return data;
        } catch (error) {
            console.error('Error listing item:', error);
            return null;
        }
    };

    const closeLevelUpModal = useCallback(() => {
        setShowLevelUp(false);
        setLevelUpData(null);
    }, []);

    const getLevelInfo = useCallback((level) => {
        return LEVELS[level] || LEVELS['Eco Novice I'];
    }, []);

    const getProgress = useCallback((xp, level) => {
        const levelInfo = LEVELS[level];
        if (!levelInfo) return 0;

        const currentLevelXP = xp - levelInfo.min;
        const xpNeeded = levelInfo.max - levelInfo.min + 1;
        return Math.min((currentLevelXP / xpNeeded) * 100, 100);
    }, []);

    const value = {
        xp: user?.xp || 0,
        level: user?.level || 'Eco Novice I',
        addXP,
        recordScan,
        showLevelUp,
        levelUpData,
        closeLevelUpModal,
        getLevelInfo,
        getProgress,
        LEVELS,
        challenges,
        updateChallengeProgress,
        claimChallengeReward,
        listItem
    };

    return <XPContext.Provider value={value}>{children}</XPContext.Provider>;
};
