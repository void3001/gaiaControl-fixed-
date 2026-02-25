import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Trash2, Calendar, IndianRupee, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useSound } from '../contexts/SoundContext';

const ScanHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const { playSimpleClick } = useSound();

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const { data } = await api.get('/xp/history');
            setHistory(data);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleListToggle = async (item) => {
        try {
            playSimpleClick();
            const { data } = await api.put(`/xp/list/${item._id}`);

            // Update local state
            setHistory(history.map(h =>
                h._id === item._id ? { ...h, isListed: data.isListed } : h
            ));

            alert(data.message);
        } catch (error) {
            console.error('Error toggling list status:', error);
        }
    };

    const handleDelete = async (itemId) => {
        try {
            playSimpleClick();
            await api.delete(`/xp/history/${itemId}`);
            setHistory(history.filter(item => item._id !== itemId));
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    // Format date helper
    const formatDate = (dateString) => {
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        };
        return new Date(dateString).toLocaleDateString('en-IN', options);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-eco-light via-white to-eco-100 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
                <header className="mb-8 flex items-center gap-4">
                    <Link to="/dashboard" onClick={playSimpleClick}>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:text-eco-600 transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </motion.button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-eco-dark">Scan History</h1>
                        <p className="text-gray-600">Review your environmental impact journey</p>
                    </div>
                </header>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin w-12 h-12 border-4 border-eco-500 border-t-transparent rounded-full"></div>
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-12 glass rounded-3xl">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No history yet</h3>
                        <p className="text-gray-500 mb-6">Start scanning items to build your eco-profile!</p>
                        <Link to="/dashboard">
                            <button className="px-6 py-2 bg-eco-500 text-white rounded-xl shadow-md hover:bg-eco-600 transition-colors">
                                Go to Dashboard
                            </button>
                        </Link>
                    </div>
                ) : (
                    <motion.div layout className="space-y-4">
                        <AnimatePresence>
                            {history.map((item) => (
                                <motion.div
                                    key={item._id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -100 }}
                                    className="glass p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                                >
                                    <div className="flex-1 flex gap-4">
                                        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                                            {item.image ? (
                                                <img
                                                    src={`http://localhost:5000${item.image}`}
                                                    alt={item.itemName}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=200';
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Leaf className="w-6 h-6 text-eco-300" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-between sm:justify-start gap-3 mb-1">
                                                <h3 className="text-lg font-bold text-gray-800">{item.itemName}</h3>
                                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(item.scannedAt)}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-4 mt-2">
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <IndianRupee className="w-4 h-4 text-green-600" />
                                                    <span className="font-medium">₹{item.estimatedValue}</span>
                                                    <span className="text-xs text-gray-400">est. value</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <Leaf className="w-4 h-4 text-eco-600" />
                                                    <span className="font-medium">{item.co2Impact}kg</span>
                                                    <span className="text-xs text-gray-400">CO2 saved</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-2 self-end sm:self-center">
                                        <button
                                            onClick={() => handleListToggle(item)}
                                            className={`p-2 rounded-lg transition-colors flex items-center justify-center ${item.isListed
                                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                : 'bg-eco-100 text-eco-700 hover:bg-eco-200'
                                                }`}
                                            title={item.isListed ? "Listed on Market" : "Add to Eco Inventory / Market"}
                                        >
                                            <Leaf className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete from history"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default ScanHistory;
