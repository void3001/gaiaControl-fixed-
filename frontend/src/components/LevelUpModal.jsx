import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Sparkles } from 'lucide-react';
import { useXP } from '../contexts/XPContext';
import { useSound } from '../contexts/SoundContext';

const LevelUpModal = () => {
    const { showLevelUp, levelUpData, closeLevelUpModal } = useXP();
    const { playLevelUp, playSimpleClick } = useSound();
    const [confetti, setConfetti] = useState([]);

    useEffect(() => {
        if (showLevelUp) {
            playLevelUp();
            // Generate confetti particles
            const particles = Array.from({ length: 50 }, (_, i) => ({
                id: i,
                x: Math.random() * 100,
                delay: Math.random() * 0.5,
                duration: 1 + Math.random() * 0.5,
            }));
            setConfetti(particles);

            // Auto-close after 5 seconds
            const timer = setTimeout(closeLevelUpModal, 5000);
            return () => clearTimeout(timer);
        }
    }, [showLevelUp, closeLevelUpModal]);

    if (!levelUpData) return null;

    const isSocietySaver = levelUpData.newLevel.includes('Climate Champion');
    const isCO2Destroyer = levelUpData.newLevel.includes('Gaia Legend');
    const isSpecialLevel = isSocietySaver || isCO2Destroyer;

    return (
        <AnimatePresence>
            {showLevelUp && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={closeLevelUpModal}
                >
                    {/* Confetti */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        {confetti.map((particle) => (
                            <motion.div
                                key={particle.id}
                                initial={{ y: '-10%', x: `${particle.x}%`, opacity: 1 }}
                                animate={{
                                    y: '110vh',
                                    rotate: 720,
                                    opacity: 0
                                }}
                                transition={{
                                    duration: particle.duration,
                                    delay: particle.delay,
                                    ease: 'linear'
                                }}
                                className="absolute w-3 h-3 bg-gradient-to-br from-eco-400 to-eco-600 rounded-sm"
                                style={{ left: 0, top: 0 }}
                            />
                        ))}
                    </div>

                    <motion.div
                        initial={{ scale: 0.5, opacity: 0, y: 50 }}
                        animate={{
                            scale: 1,
                            opacity: 1,
                            y: 0,
                            rotate: isSpecialLevel ? [0, -5, 5, -5, 5, 0] : 0
                        }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{
                            type: 'spring',
                            damping: 15,
                            stiffness: 300,
                            rotate: { duration: 0.5, delay: 0.3 }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className={`glass-intense rounded-3xl p-8 max-w-md w-full relative ${isSpecialLevel ? 'border-4 border-eco-500' : ''
                            }`}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => {
                                playSimpleClick();
                                closeLevelUpModal();
                            }}
                            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>

                        {/* Sparkles for special levels */}
                        {isSpecialLevel && (
                            <div className="absolute -top-2 -right-2">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                >
                                    <Sparkles className="w-8 h-8 text-yellow-500" />
                                </motion.div>
                            </div>
                        )}

                        <div className="text-center">
                            {/* Trophy Icon */}
                            <motion.div
                                animate={{
                                    scale: [1, 1.2, 1],
                                    rotate: [0, 10, -10, 0]
                                }}
                                transition={{
                                    duration: 0.5,
                                    repeat: isSpecialLevel ? 3 : 0,
                                    delay: 0.2
                                }}
                                className="inline-block mb-6"
                            >
                                <div className={`w-24 h-24 ${isSpecialLevel
                                    ? 'bg-gradient-to-br from-yellow-400 to-yellow-600'
                                    : 'bg-gradient-to-br from-eco-500 to-eco-700'
                                    } rounded-full flex items-center justify-center shadow-2xl`}>
                                    <Trophy className="w-12 h-12 text-white" />
                                </div>
                            </motion.div>

                            {/* Level Up Text */}
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-3xl font-bold text-gray-800 mb-2"
                            >
                                Level Up!
                            </motion.h2>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-gray-600 mb-6"
                            >
                                You've advanced from <span className="font-semibold text-eco-dark">{levelUpData.oldLevel}</span> to
                            </motion.p>

                            {/* New Level Badge */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: [0, 1.2, 1] }}
                                transition={{
                                    delay: 0.5,
                                    type: 'spring',
                                    stiffness: 200
                                }}
                                className={`inline-block ${isCO2Destroyer
                                    ? 'bg-gradient-to-r from-eco-dark to-eco-500'
                                    : isSocietySaver
                                        ? 'bg-eco-600'
                                        : 'bg-eco-500'
                                    } text-white px-8 py-4 rounded-2xl font-bold text-2xl shadow-xl mb-6`}
                            >
                                {levelUpData.newLevel}
                            </motion.div>

                            {/* Special Messages */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.7 }}
                                className="space-y-2"
                            >
                                {isSocietySaver && (
                                    <div className="bg-eco-50 border-2 border-eco-500 rounded-xl p-4">
                                        <p className="text-eco-dark font-semibold text-lg mb-1">
                                            🌍 Climate Champion! 🌍
                                        </p>
                                        <p className="text-sm text-gray-700">
                                            You're making a real difference! Your actions are helping create a sustainable future for everyone.
                                        </p>
                                    </div>
                                )}

                                {isCO2Destroyer && (
                                    <div className="bg-gradient-to-r from-eco-100 to-yellow-50 border-2 border-yellow-500 rounded-xl p-4">
                                        <p className="text-eco-dark font-semibold text-lg mb-1">
                                            ⚡ Gaia Legend! ⚡
                                        </p>
                                        <p className="text-sm text-gray-700">
                                            Maximum level achieved! You're a true environmental champion. Keep inspiring others!
                                        </p>
                                    </div>
                                )}

                                {!isSpecialLevel && (
                                    <p className="text-gray-600 text-sm">
                                        Keep scanning items and making eco-friendly choices to level up further!
                                    </p>
                                )}
                            </motion.div>

                            {/* Continue Button */}
                            <motion.button
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.9 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    playSimpleClick();
                                    closeLevelUpModal();
                                }}
                                className="mt-6 px-8 py-3 bg-eco-dark text-white rounded-xl font-semibold hover:bg-eco-700 transition-colors shadow-lg"
                            >
                                Continue
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default LevelUpModal;
