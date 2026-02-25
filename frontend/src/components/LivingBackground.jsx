import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const LivingBackground = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: e.clientX,
                y: e.clientY
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Generate random particles
    const particles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 20 + 5,
        duration: Math.random() * 20 + 10,
        delay: Math.random() * 5
    }));

    return (
        <div className="fixed inset-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
            {/* Dynamic Gradient Morphing */}
            <motion.div
                animate={{
                    background: [
                        'linear-gradient(to bottom right, #f0fdf4, #ffffff, #ecfccb)', // green-ish
                        'linear-gradient(to bottom right, #eff6ff, #ffffff, #f0fdf4)', // blue-ish
                        'linear-gradient(to bottom right, #fdf4ff, #ffffff, #eff6ff)', // purple-ish
                        'linear-gradient(to bottom right, #f0fdf4, #ffffff, #ecfccb)'  // back to green
                    ]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 w-full h-full opacity-60"
            />

            {/* Interactive Glow following mouse */}
            <motion.div
                animate={{
                    x: mousePosition.x - 200,
                    y: mousePosition.y - 200
                }}
                transition={{ type: "spring", damping: 30, stiffness: 200 }}
                className="absolute w-[400px] h-[400px] bg-gradient-to-r from-eco-300/20 to-blue-300/20 rounded-full blur-3xl"
            />

            {/* Floating Particles */}
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    initial={{ x: `${p.x}vw`, y: '110vh', rotate: 0 }}
                    animate={{
                        y: '-10vh',
                        rotate: 360,
                        x: [`${p.x}vw`, `${p.x + (Math.random() * 10 - 5)}vw`, `${p.x}vw`]
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: "linear"
                    }}
                    className="absolute"
                >
                    <div
                        className={`rounded-full ${p.id % 2 === 0 ? 'bg-eco-200/40' : 'bg-blue-200/40'}`}
                        style={{ width: p.size, height: p.size }}
                    />
                </motion.div>
            ))}

            {/* Overlay Pattern/Texture for premium feel */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
        </div>
    );
};

export default LivingBackground;
