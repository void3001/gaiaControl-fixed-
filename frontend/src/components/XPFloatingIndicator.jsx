import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const XPFloatingIndicator = ({ trigger }) => {
    const [points, setPoints] = useState([]);

    useEffect(() => {
        if (trigger) {
            const id = Date.now();
            setPoints(prev => [...prev, { id, amount: 10 }]);

            // Cleanup after animation
            setTimeout(() => {
                setPoints(prev => prev.filter(p => p.id !== id));
            }, 2000);
        }
    }, [trigger]);

    return (
        <div className="absolute top-0 right-0 w-full h-full pointer-events-none overflow-hidden">
            <AnimatePresence>
                {points.map(point => (
                    <motion.div
                        key={point.id}
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{ opacity: 1, y: -100, scale: 1.5 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="absolute right-10 top-1/2 flex flex-col items-center"
                    >
                        <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm">
                            +{point.amount} XP
                        </span>
                        <span className="text-sm font-bold text-green-600 bg-white/80 px-2 py-1 rounded-full mt-1">
                            Scanned!
                        </span>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default XPFloatingIndicator;
