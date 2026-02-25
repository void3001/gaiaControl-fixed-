import { motion, AnimatePresence, useSpring, useTransform, animate } from 'framer-motion';
import { useXP } from '../contexts/XPContext';
import { Trophy, Zap, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

const AnimatedCounter = ({ value }) => {
    const nodeRef = useRef();
    const prevValueRef = useRef(value);

    useEffect(() => {
        const node = nodeRef.current;
        const prevValue = prevValueRef.current;

        const controls = animate(prevValue, value, {
            duration: 1.5,
            ease: "easeOut",
            onUpdate(value) {
                node.textContent = Math.round(value);
            }
        });

        prevValueRef.current = value;
        return () => controls.stop();
    }, [value]);

    return <span ref={nodeRef} />;
};

const XPDisplay = () => {
    const { xp, level, getLevelInfo, getProgress } = useXP();
    const levelInfo = getLevelInfo(level);
    const progress = getProgress(xp, level);
    const prevXpRef = useRef(xp);

    // Confetti & Celebration Logic
    useEffect(() => {
        const prevXP = prevXpRef.current;
        const diff = xp - prevXP;

        // Check for multiples of 30 threshold crossing
        // We check if we crossed a 30-mark boundary (e.g. 290 -> 310 crosses 300)
        // Simple heuristic: if (xp % 30 === 0) or if integer division changes
        const prevTier = Math.floor(prevXP / 30);
        const currentTier = Math.floor(xp / 30);

        if (xp > prevXP && currentTier > prevTier) {
            // Trigger Confetti
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#34d399', '#10b981', '#ffffff'], // Green/White theme
                shapes: ['circle', 'square'], // Leaves would require SVG, circles are organic enough
                disableForReducedMotion: true
            });
        }

        prevXpRef.current = xp;
    }, [xp]);

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="glass rounded-2xl p-4 shadow-xl border border-white/40 bg-white/60 backdrop-blur-xl relative overflow-hidden"
        >
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/20 rounded-full blur-3xl -z-10 animate-pulse" />

            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Trophy className={`w-5 h-5 ${level.includes('Gaia') ? 'text-yellow-500 animate-bounce' : 'text-emerald-700'}`} />
                    <span className="font-bold text-gray-700 font-outfit">Current Level</span>
                </div>
                <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-500" />
                    <span className="font-black text-emerald-900 text-2xl font-mono">
                        <AnimatedCounter value={xp} /> <span className="text-sm text-emerald-600">XP</span>
                    </span>
                </div>
            </div>

            {/* Animated Level Badge */}
            <AnimatePresence mode='wait'>
                <motion.div
                    key={level}
                    initial={{ rotateX: 90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: -90, opacity: 0 }}
                    transition={{ duration: 0.5, type: "spring" }}
                    className={`level-badge bg-gradient-to-r ${levelInfo.color.replace('bg-', 'from-').replace('-500', '-500 to-emerald-400')} text-white px-4 py-2 rounded-xl text-center font-bold mb-4 shadow-lg border border-white/30 relative overflow-hidden group`}
                >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:animate-shimmer" />
                    <div className="flex items-center justify-center gap-2">
                        {level.includes('Legend') && <Sparkles className="w-4 h-4 animate-spin-slow" />}
                        {level}
                        {level.includes('Legend') && <Sparkles className="w-4 h-4 animate-spin-slow" />}
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Organic Progress Bar */}
            {levelInfo.next && (
                <div className="relative pt-2">
                    <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                        <span>{levelInfo.min} XP</span>
                        <span>{levelInfo.max + 1} XP</span>
                    </div>

                    <div className="w-full bg-gray-200/50 rounded-full h-4 overflow-hidden shadow-inner border border-white/50 relative">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ type: "spring", stiffness: 40, damping: 10, mass: 1 }} // Heavy, organic feel
                            className="h-full bg-gradient-to-r from-emerald-400 to-green-600 relative"
                        >
                            {/* Shimmer Effect */}
                            <motion.div
                                className="absolute inset-0 bg-white/50"
                                initial={{ x: '-100%', opacity: 0 }}
                                animate={{ x: '100%', opacity: [0, 1, 0] }}
                                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut", repeatDelay: 1 }}
                            />

                            {/* Particles/Bubbles inside bar */}
                            <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/50 blur-[2px]" />
                        </motion.div>
                    </div>

                    <p className="text-xs text-gray-500 mt-2 text-center font-medium">
                        <span className="text-emerald-600 font-bold">{levelInfo.max + 1 - xp} XP</span> until {levelInfo.next}
                    </p>
                </div>
            )}

            {level.includes('Gaia Legend X') && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center mt-2"
                >
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">🌟 MAX LEVEL ACHIEVED 🌟</span>
                </motion.div>
            )}
        </motion.div>
    );
};

export default XPDisplay;
