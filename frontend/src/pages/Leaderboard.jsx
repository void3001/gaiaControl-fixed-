import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, User, ArrowLeft, Leaf, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const Leaderboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const { data } = await api.get('/xp/leaderboard');
            setUsers(data);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const getRankIcon = (index) => {
        switch (index) {
            case 0: return <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
            case 1: return <Medal className="w-6 h-6 text-gray-400 fill-gray-400" />;
            case 2: return <Medal className="w-6 h-6 text-amber-600 fill-amber-600" />;
            default: return <span className="text-gray-500 font-bold font-mono">#{index + 1}</span>;
        }
    };

    const getRowStyle = (index) => {
        switch (index) {
            case 0: return "bg-gradient-to-r from-yellow-50 to-white border-l-4 border-yellow-400";
            case 1: return "bg-gradient-to-r from-gray-50 to-white border-l-4 border-gray-300";
            case 2: return "bg-gradient-to-r from-amber-50 to-white border-l-4 border-amber-600";
            default: return "bg-white hover:bg-gray-50";
        }
    };

    return (
        <div className="min-h-screen bg-eco-light p-6 pb-24">
            <div className="max-w-3xl mx-auto pt-20">
                <header className="mb-8 relative text-center">
                    <Link to="/dashboard" className="absolute left-0 top-1 p-2 hover:bg-gray-100 rounded-full transition-colors md:absolute">
                        <ArrowLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <h1 className="text-3xl font-bold text-eco-dark flex items-center justify-center gap-3">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        Global Leaderboard
                    </h1>
                    <p className="text-gray-500 mt-2">Top Eco-Warriors making a difference</p>
                </header>

                <div className="bg-white/50 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin w-8 h-8 border-4 border-eco-500 border-t-transparent rounded-full"></div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {users.map((user, index) => (
                                <motion.div
                                    key={user._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`relative p-4 rounded-2xl shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02] ${getRowStyle(index)}`}
                                >
                                    {/* Rank */}
                                    <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                                        {getRankIcon(index)}
                                    </div>

                                    {/* Avatar */}
                                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden border-2 border-white shadow-sm">
                                        {user.avatar ? (
                                            <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-6 h-6 text-gray-400" />
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-gray-800 truncate">{user.username}</h3>
                                        <p className="text-xs text-eco-600 font-medium">{user.level}</p>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center gap-6">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-xs text-gray-500">Impact</p>
                                            <p className="font-bold text-green-600 flex items-center justify-end gap-1">
                                                <Leaf className="w-3 h-3" />
                                                {user.co2Saved}kg
                                            </p>
                                        </div>
                                        <div className="text-right w-20">
                                            <p className="text-xs text-gray-500">XP</p>
                                            <p className="font-bold text-eco-700 text-lg">{user.xp}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
