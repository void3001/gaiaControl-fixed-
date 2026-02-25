import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TreeDeciduous, Wind, Droplets } from 'lucide-react'; // Removed Sprout
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import TreeCard from '../components/TreeCard';

const TreePlantation = () => {
    const navigate = useNavigate();
    const [trees, setTrees] = useState([]);
    const [stats, setStats] = useState({ totalTrees: 0, totalCO2: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrees();
    }, []);

    const fetchTrees = async () => {
        try {
            const { data } = await api.get('/trees/user');
            setTrees(data.trees);
            setStats(data.stats);
        } catch (error) {
            console.error('Error fetching trees:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 relative overflow-hidden">
            {/* Header */}
            <motion.header
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="glass-intense border-b border-gray-200 sticky top-0 z-40"
            >
                <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center">
                            <TreeDeciduous className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">My Forest</h1>
                            <p className="text-xs text-gray-600">Track your environmental impact</p>
                        </div>
                    </div>
                </div>
            </motion.header>

            {/* Main Content */}
            <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">

                {/* Stats Hero */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                    <div className="glass-intense rounded-2xl p-6 shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                        <div className="flex items-center gap-3 mb-2">
                            <TreeDeciduous className="w-6 h-6 text-emerald-100" />
                            <h3 className="font-semibold opacity-90">Total Trees Planted</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.totalTrees}</p>
                    </div>

                    <div className="glass-intense rounded-2xl p-6 shadow-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                            <Wind className="w-6 h-6 text-gray-500" />
                            <h3 className="font-semibold text-gray-600">Lifetime CO₂ Offset</h3>
                        </div>
                        <p className="text-4xl font-bold text-gray-800">{stats.totalCO2} <span className="text-lg font-normal text-gray-500">kg/yr</span></p>
                    </div>

                    <div className="glass-intense rounded-2xl p-6 shadow-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                            <Droplets className="w-6 h-6 text-blue-500" /> {/* Replaced Sprout with Droplets as a placeholder for growth/water/life concept if Sprout is missing or just to vary icons */}
                            <h3 className="font-semibold text-gray-600">Forest Status</h3>
                        </div>
                        <p className="text-xl font-bold text-emerald-600">
                            {stats.totalTrees > 10 ? 'Thriving Ecosystem' : stats.totalTrees > 0 ? 'Growing Grove' : 'Seeds of Change'}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Keep planting to grow your forest!</p>
                    </div>
                </motion.section>

                {/* Tree Grid */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <TreeDeciduous className="w-6 h-6 text-emerald-600" />
                        Your Plantations
                    </h2>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full"></div>
                        </div>
                    ) : trees.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {trees.map((tree, index) => (
                                <TreeCard key={tree._id} tree={tree} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 glass rounded-2xl">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <TreeDeciduous className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700">No Trees Yet</h3>
                            <p className="text-gray-500 max-w-md mx-auto mt-2">
                                Purchase items from the Marketplace to plant your first tree and start offsetting carbon!
                            </p>
                            <button
                                onClick={() => navigate('/marketplace')}
                                className="mt-6 px-6 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition"
                            >
                                Go to Marketplace
                            </button>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default TreePlantation;
