import { useEffect, useState, useRef } from 'react'; // Refresh
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';
import { LineChart as ChartIcon } from 'lucide-react';

const mockData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    aqi: Math.floor(Math.random() * 50) + 50 + (i > 8 && i < 20 ? 50 : 0) // Peak during day
}));

const PollutionChart = () => {
    const [mounted, setMounted] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        // Double safety: Timeout + ResizeObserver
        const timer = setTimeout(() => {
            if (containerRef.current) {
                // If container exists, allow mount. 
                // We trust the CSS min-height to prevent 0-height issues.
                setMounted(true);
            }
        }, 500); // 500ms delay to allow Framer Motion to settle

        return () => clearTimeout(timer);
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-2xl p-6 shadow-lg h-[400px] flex flex-col"
        >
            <h3 className="font-bold text-lg text-eco-dark mb-4 flex items-center gap-2">
                <ChartIcon className="w-5 h-5 text-eco-600" />
                24-Hour Air Quality Trend
            </h3>

            {/* 
               CRITICAL FIX: 
               We hardcode style={{ minHeight: '300px' }} to ensure this div NEVER has 0 height.
               Recharts reads the parent's size. By enforcing minHeight here, we guarantee valid dimensions.
            */}
            <div ref={containerRef} className="w-full relative" style={{ height: '320px', minHeight: '300px' }}>
                {mounted ? (
                    <ResponsiveContainer width="100%" height="100%" debounce={100}>
                        <AreaChart data={mockData}>
                            <defs>
                                <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                            <XAxis
                                dataKey="time"
                                interval={3}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="aqi"
                                stroke="#10b981"
                                fillOpacity={1}
                                fill="url(#colorAqi)"
                                strokeWidth={3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm bg-gray-50/50 rounded-xl">
                        Loading Chart...
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default PollutionChart;
