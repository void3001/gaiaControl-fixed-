import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, Leaf, DollarSign, TrendingUp, ExternalLink, ArrowLeft, Loader, MessageCircle, LogOut, Trash2, ShoppingBag, TreeDeciduous } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useXP } from '../contexts/XPContext';
import { useAuth } from '../contexts/AuthContext';
import LevelUpModal from '../components/LevelUpModal';
import XPFloatingIndicator from '../components/XPFloatingIndicator';
import { useSound } from '../contexts/SoundContext';
import EcoGlobalGallery from '../components/EcoGlobalGallery';
import ChatDrawer from '../components/ChatDrawer';
import api from '../utils/api';
import { useEffect } from 'react';

const Marketplace = () => {
    const navigate = useNavigate();
    const { user, updateUser, checkAuth } = useAuth(); // Need checkAuth for hard refresh
    const { recordScan, updateChallengeProgress } = useXP();
    const { playScanSound, playSimpleClick, playXPGain, playSuccess, playError } = useSound();
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [xpTrigger, setXpTrigger] = useState(0);

    // Eco-Inventory State
    const [listings, setListings] = useState([]);
    const [loadingListings, setLoadingListings] = useState(true);

    // Chat State
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Purchased Items State
    const [purchasedItems, setPurchasedItems] = useState([]);
    const [treesPlanted, setTreesPlanted] = useState(0);

    // Fetch listings on mount
    useEffect(() => {
        fetchListings();
        fetchPurchases();
    }, []);

    const fetchListings = async () => {
        try {
            const { data } = await api.get('/listings');
            setListings(data);
        } catch (error) {
            console.error('Error fetching listings:', error);
        } finally {
            setLoadingListings(false);
        }
    };

    const fetchPurchases = async () => {
        try {
            const { data } = await api.get('/orders/my-purchases');
            setPurchasedItems(data.purchases);
            setTreesPlanted(data.treesPlanted);
        } catch (error) {
            console.error('Error fetching purchases:', error);
        }
    };

    const handleChatClick = (product) => {
        if (!user) {
            alert('Please login to chat');
            return;
        }
        setSelectedProduct(product);
        setIsChatOpen(true);
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setAnalysis(null);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setAnalysis(null);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const analyzeImage = async () => {
        if (!selectedFile) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('image', selectedFile);

            const { data } = await api.post('/analysis/scan', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setAnalysis(data);

            // Record scan and award XP - this returns the new scan record
            const scanResult = await recordScan(
                data.product.name,
                data.value.estimated,
                data.environmental.co2Saved,
                data.imageUrl // Pass the image URL from backend
            );

            // IMMEDIATE UPDATE: Add the new scan to local user state for instant UI feedback
            if (user && scanResult) {
                const newScanItem = {
                    _id: scanResult._id || scanResult.scanId,
                    itemName: data.product.name,
                    estimatedValue: data.value.estimated,
                    co2Impact: data.environmental.co2Saved,
                    image: data.imageUrl,
                    isListed: false,
                    scannedAt: new Date()
                };

                // Update user state immediately without waiting for backend sync
                updateUser({
                    ...user,
                    scannedItems: [newScanItem, ...(user.scannedItems || [])]
                });
            }

            // Background sync with backend as backup (non-blocking)
            checkAuth().catch(err => console.warn('Background sync failed:', err));

            // Trigger Effects
            playScanSound();
            setXpTrigger(prev => prev + 1);

            // Auto-reset upload area for next scan
            setSelectedFile(null);
            setPreview(null);

        } catch (error) {
            console.error('Error analyzing image:', error);

            // Show the specific message from the backend (e.g. "Quota exceeded")
            const msg = error.response?.data?.message || 'Failed to analyze image. Please try again.';
            alert(msg);

            // If it's a 503 (Quota), we don't clear the preview so they can try again
            if (error.response?.status !== 503) {
                setPreview(null);
                setAnalysis(null);
            }
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setSelectedFile(null);
        setPreview(null);
        setAnalysis(null);
    };

    const handleRemoveFromInventory = async (itemId) => {
        if (!window.confirm('Are you sure you want to remove this item from your inventory?')) return;

        try {
            playSimpleClick();
            await api.delete(`/xp/history/${itemId}`);
            await checkAuth(); // Sync UI
        } catch (error) {
            console.error('Error deleting item:', error);
            alert('Failed to remove item');
        }
    };

    const handleList = async (item) => {
        playSimpleClick();
        if (item.isListed) return;

        setLoading(true); // Blocking UI loading
        try {
            const { data } = await api.post('/listings', {
                scanId: item._id
            });

            // 1. Play success effects immediately
            playXPGain();
            if (data.leveledUp) {
                setXpTrigger(prev => prev + 1);
            }

            // 2. Update Challenge
            if (data.challengeCompleted) {
                updateChallengeProgress('start_listing', 1);
            }

            // 3. IMMEDIATE LOCAL UPDATE: Update user's scanned items to show as listed
            if (user && user.scannedItems) {
                const updatedScannedItems = user.scannedItems.map(i =>
                    i._id === item._id ? { ...i, isListed: true } : i
                );
                updateUser({ ...user, scannedItems: updatedScannedItems });
            }

            // 4. Background sync as backup (non-blocking)
            checkAuth().catch(err => console.warn('Background sync failed:', err));

            // 5. Also refresh global listings to see your new item there
            await fetchListings();

            // Reset scan state
            setAnalysis(null);
            setSelectedFile(null);
            setPreview(null);

        } catch (error) {
            console.error('Error listing item:', error);

            // SELF-HEALING: If backend says it's already listed, 
            // but UI thought it wasn't, we need to sync.
            if (error.response?.status === 400 && error.response?.data?.message?.includes('already listed')) {
                await checkAuth(); // Resync user state
                await fetchListings(); // Resync marketplace
                // Don't alert, just sync. User will now see "Remove" button.
                return;
            }

            alert(error.response?.data?.message || 'Failed to list item');
        } finally {
            setLoading(false);
        }
    };

    const handleBuy = async (listing) => {
        if (!confirm(`Confirm purchase of ${listing.title} for ₹${listing.price}? This will plant a tree! 🌱`)) return;

        setLoading(true);
        try {
            const { data } = await api.post('/orders', { listingId: listing._id });

            // Play success sounds
            playSuccess();
            playXPGain();

            // Show result
            alert(`🎉 Purchase Successful!\n\n🌱 A ${data.tree.type} Tree has been planted in your forest!\n✨ You earned ${data.xp - user.xp} XP!`);

            // Refresh user to get new XP/Level/Trees
            await checkAuth();

            // Refresh purchased items list and marketplace listings
            await fetchPurchases();
            await fetchListings();

        } catch (error) {
            console.error('Purchase error:', error);
            playError();
            alert(error.response?.data?.message || 'Purchase failed');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveListing = async (listingOrItem) => {
        // Support both listing object or scanned item object
        const scanId = listingOrItem.originalScanId || listingOrItem._id;

        if (!confirm('Are you sure you want to remove this item from the Global Gallery?')) return;

        try {
            // IMMEDIATE UPDATE: Update local state first for instant UI feedback
            setListings(prev => prev.filter(l => l.originalScanId !== scanId));

            if (user && user.scannedItems) {
                const updatedScannedItems = user.scannedItems.map(item =>
                    item._id === scanId ? { ...item, isListed: false } : item
                );
                updateUser({ ...user, scannedItems: updatedScannedItems });
            }

            // Then make API call to persist the change
            await api.delete(`/listings/by-scan/${scanId}`);

        } catch (error) {
            console.error('Error removing listing:', error);
            alert('Failed to remove listing');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-eco-light via-white to-eco-100 relative overflow-hidden">
            <LevelUpModal />
            <XPFloatingIndicator trigger={xpTrigger} />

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
                        <div className="w-10 h-10 bg-gradient-to-br from-eco-dark to-eco-500 rounded-2xl flex items-center justify-center">
                            <Leaf className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-eco-dark">E-Waste Marketplace</h1>
                            <p className="text-xs text-gray-600">Analyze & Resell Your Electronics</p>
                        </div>
                    </div>
                </div>
            </motion.header>

            {/* Main Content */}
            <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Title */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 text-center"
                >
                    <h1 className="text-4xl font-bold text-eco-dark mb-3">♻️ E-Waste Marketplace</h1>
                    <p className="text-gray-600 text-lg">Turn your old electronics into cash while saving the planet</p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Upload Section */}
                    <div>
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-intense rounded-3xl p-8 shadow-2xl bg-gradient-to-br from-white to-eco-50/30"
                        >
                            <h2 className="text-2xl font-bold text-eco-dark mb-2">📸 Upload Item Photo</h2>
                            <p className="text-sm text-gray-600 mb-6">
                                Take a clear photo of your electronic device for AI analysis
                            </p>

                            {!preview ? (
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    className={`upload-zone ${isDragging ? 'dragging' : ''} rounded-2xl p-12 text-center cursor-pointer`}
                                >
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer">
                                        <Upload className="w-16 h-16 text-eco-dark mx-auto mb-4" />
                                        <p className="text-gray-700 font-semibold mb-2">
                                            Drop your image here or click to browse
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Supports JPG, PNG, WebP
                                        </p>
                                    </label>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="relative rounded-2xl overflow-hidden shadow-lg">
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="w-full h-64 object-cover"
                                        />
                                    </div>

                                    <div className="flex gap-3">
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={analyzeImage}
                                            disabled={loading}
                                            className="flex-1 bg-gradient-to-r from-eco-dark to-eco-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader className="w-5 h-5 animate-spin" />
                                                    Analyzing...
                                                </>
                                            ) : (
                                                <>
                                                    <ImageIcon className="w-5 h-5" />
                                                    Analyze Item
                                                </>
                                            )}
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={reset}
                                            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                                        >
                                            Reset
                                        </motion.button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Analysis Results */}
                    <div>
                        {!analysis ? (
                            <motion.div
                                key="placeholder"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="glass rounded-3xl p-12 text-center h-full flex flex-col items-center justify-center"
                            >
                                <div className="w-24 h-24 bg-eco-100 rounded-full flex items-center justify-center mb-6">
                                    <Leaf className="w-12 h-12 text-eco-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                    Awaiting Analysis
                                </h3>
                                <p className="text-gray-500 text-sm">
                                    Upload an image to get started with AI-powered analysis
                                </p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="results"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-4"
                            >
                                {/* XP Reward Notification */}
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="glass-dark rounded-2xl p-4 border-2 border-eco-500"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-eco-dark font-semibold">✨ Scan Complete!</span>
                                        <span className="text-eco-600 font-bold">+10 XP</span>
                                    </div>
                                </motion.div>

                                {/* Product Info - Simplified */}
                                <div className="glass-intense rounded-2xl p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-eco-dark mb-4">Product Identified</h3>
                                    <div className="space-y-2">
                                        <p className="text-2xl font-bold text-gray-800">
                                            {analysis && analysis.product && analysis.product.name ? analysis.product.name : 'Unknown'}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Category: <span className="font-semibold">
                                                {analysis && analysis.product && analysis.product.category ? analysis.product.category : 'Electronics'}
                                            </span>
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Condition: <span className="font-semibold text-eco-600">
                                                {analysis && analysis.product && analysis.product.condition ? analysis.product.condition : 'Good'}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Value Estimation */}
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="glass-intense rounded-2xl p-6 shadow-lg"
                                >
                                    <h3 className="text-lg font-bold text-eco-dark mb-4 flex items-center gap-2">
                                        <DollarSign className="w-5 h-5" />
                                        Estimated Value
                                    </h3>
                                    <div className="text-center mb-4">
                                        <p className="text-4xl font-bold text-eco-600">
                                            ₹{(analysis?.value?.estimated || 0).toLocaleString('en-IN')}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Range: ₹{(analysis?.value?.min || 0).toLocaleString('en-IN')} - ₹{(analysis?.value?.max || 0).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                </motion.div>

                                {/* Environmental Impact */}
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className="glass rounded-2xl p-6 shadow-lg bg-gradient-to-br from-green-50 to-eco-50"
                                >
                                    <h3 className="text-lg font-bold text-eco-dark mb-4 flex items-center gap-2">
                                        <Leaf className="w-5 h-5" />
                                        Environmental Impact
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-700">CO₂ Saved:</span>
                                            <span className="font-bold text-eco-600">{analysis.environmental.co2Saved}g</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-700">Trees Equivalent:</span>
                                            <span className="font-bold text-eco-600">{analysis.environmental.treesEquivalent} 🌳</span>
                                        </div>
                                        {analysis.environmental.waterSaved && (
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-700">Water Saved:</span>
                                                <span className="font-bold text-blue-600">{analysis.environmental.waterSaved.toLocaleString()} L</span>
                                            </div>
                                        )}
                                        {analysis.environmental.energySaved && (
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-700">Energy Saved:</span>
                                                <span className="font-bold text-yellow-600">{analysis.environmental.energySaved} kWh</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                                            <span className="text-sm text-gray-700">Weight:</span>
                                            <span className="font-bold text-gray-700">{analysis.environmental.weight} kg</span>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Sell Recommendation */}
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="glass-intense rounded-2xl p-6 shadow-lg border-l-4 border-eco-500"
                                >
                                    <h3 className="text-lg font-bold text-eco-dark mb-2">
                                        ♻️ {analysis?.recommendations?.action || 'Consider selling this item!'}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Reselling saves the environment and earns you money!
                                    </p>

                                    <div className="space-y-2 mb-4">
                                        <p className="text-sm font-semibold text-gray-700">Recommended Markets:</p>
                                        {(analysis?.recommendations?.markets || []).map((market, index) => (
                                            <a
                                                key={index}
                                                href={market.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-3 bg-white rounded-xl hover:bg-eco-50 transition-colors group"
                                            >
                                                <span className="font-medium text-gray-800">{market.name}</span>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <span>{market.commission}</span>
                                                    <ExternalLink className="w-4 h-4 group-hover:text-eco-600" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>

                                    <div className="bg-eco-50 rounded-xl p-4">
                                        <p className="text-sm font-semibold text-eco-dark mb-2 flex items-center gap-2">
                                            <TrendingUp className="w-4 h-4" />
                                            Tips for Maximum Profit:
                                        </p>
                                        <ul className="space-y-1 text-xs text-gray-700">
                                            {(analysis?.recommendations?.tips || []).map((tip, index) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <span className="text-eco-600 mt-0.5">•</span>
                                                    <span>{tip}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </motion.div>

                                {/* Scan Another Button */}
                                <motion.button
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.5 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => window.location.reload()}
                                    className="w-full py-4 bg-white border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-medium hover:border-eco-500 hover:text-eco-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Upload className="w-5 h-5" />
                                    Scan Another Item
                                </motion.button>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Eco Inventory Global Gallery */}
                <div className="mt-16">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold text-eco-dark flex items-center gap-2">
                                <DollarSign className="w-8 h-8 text-eco-600" />
                                Global Eco-Gallery
                            </h2>
                            <p className="text-gray-600 mt-1">Discover, chat, and buy from other eco-warriors</p>
                        </div>
                    </div>

                    {loadingListings ? (
                        <div className="flex justify-center py-12">
                            <Loader className="w-8 h-8 text-eco-500 animate-spin" />
                        </div>
                    ) : (
                        <EcoGlobalGallery
                            listings={listings}
                            onChatClick={handleChatClick}
                            onRemoveClick={handleRemoveListing}
                            onBuyClick={handleBuy}
                            currentUser={user}
                        />
                    )}
                </div>

                {/* My Inventory Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-12"
                >
                    <h2 className="text-2xl font-bold text-eco-dark mb-6 flex items-center gap-2">
                        <DollarSign className="w-6 h-6 text-eco-600" />
                        Your Eco-Inventory
                    </h2>

                    {user?.scannedItems?.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {user.scannedItems.map((item) => (
                                <motion.div
                                    key={item._id || item.scanId}
                                    whileHover={{ y: -5 }}
                                    className="glass rounded-2xl p-4 shadow-md hover:shadow-xl transition-all relative overflow-hidden group"
                                >
                                    <div className="absolute top-3 right-3 flex gap-2 z-10">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemoveFromInventory(item._id);
                                            }}
                                            className="bg-white/90 p-1.5 rounded-lg text-red-500 hover:bg-red-50 shadow-sm transition-colors"
                                            title="Delete from Inventory"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <div className="bg-eco-100 text-eco-700 text-xs font-bold px-2 py-1 rounded-lg flex items-center">
                                            {item.isListed ? 'Listed' : 'Verified'}
                                        </div>
                                    </div>
                                    <div className="w-full h-32 bg-gray-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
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
                                            <Leaf className="w-8 h-8 text-eco-300" />
                                        )}
                                    </div>
                                    <h3 className="font-bold text-gray-800">{item.itemName}</h3>
                                    <div className="flex justify-between items-center mt-2 text-sm">
                                        <span className="text-gray-500">Value:</span>
                                        <span className="font-bold text-eco-600">₹{item.estimatedValue}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-1 text-sm">
                                        <span className="text-gray-500">CO2 Saved:</span>
                                        <span className="font-bold text-green-600">{item.co2Impact}g</span>
                                    </div>

                                    <button
                                        onClick={() => handleList(item)}
                                        className={`w-full mt-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${item.isListed
                                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                            : 'bg-eco-dark text-white opacity-0 group-hover:opacity-100 hover:bg-eco-800'
                                            }`}
                                    >
                                        <DollarSign className="w-4 h-4" />
                                        {item.isListed ? 'Listed for Sale' : 'List for Sale'}
                                    </button>

                                    {item.isListed && (
                                        <>
                                            <button
                                                onClick={() => handleChatClick(item)}
                                                className="w-full mt-2 py-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 bg-eco-50 text-eco-700 hover:bg-eco-100 border border-eco-200"
                                            >
                                                <MessageCircle className="w-4 h-4" />
                                                Chat with Buyers
                                            </button>

                                            {/* We can now pass the item directly to handleRemoveListing because it handles scanId lookup */}
                                            <button
                                                onClick={() => handleRemoveListing(item)}
                                                className="w-full mt-2 py-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100"
                                            >
                                                Remove from Sale
                                            </button>
                                        </>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 glass rounded-2xl">
                            <p className="text-gray-500">No items scanned yet. Start scanning to build your inventory!</p>
                        </div>
                    )}
                </motion.div>

                {/* My Purchased Items */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-eco-dark flex items-center gap-2">
                            <ShoppingBag className="w-6 h-6 text-eco-600" />
                            My Purchased Items
                        </h2>
                        <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl shadow-md">
                            <TreeDeciduous className="w-5 h-5" />
                            <span className="font-bold">{treesPlanted}</span>
                            <span className="text-sm opacity-90">Trees Planted</span>
                        </div>
                    </div>

                    {purchasedItems.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {purchasedItems.map((item) => (
                                <motion.div
                                    key={item._id}
                                    whileHover={{ y: -5 }}
                                    className="glass rounded-2xl p-4 shadow-md hover:shadow-xl transition-all relative overflow-hidden border border-emerald-100"
                                >
                                    <div className="absolute top-3 right-3 z-10">
                                        <div className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                                            <ShoppingBag className="w-3 h-3" />
                                            Purchased
                                        </div>
                                    </div>
                                    <div className="w-full h-32 bg-gray-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                                        {item.image ? (
                                            <img
                                                src={`http://localhost:5000${item.image}`}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=200';
                                                }}
                                            />
                                        ) : (
                                            <Leaf className="w-8 h-8 text-eco-300" />
                                        )}
                                    </div>
                                    <h3 className="font-bold text-gray-800">{item.title}</h3>
                                    <div className="flex justify-between items-center mt-2 text-sm">
                                        <span className="text-gray-500">Paid:</span>
                                        <span className="font-bold text-eco-600">₹{item.price}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-1 text-sm">
                                        <span className="text-gray-500">CO₂ Saved:</span>
                                        <span className="font-bold text-green-600">{item.co2Saved}g</span>
                                    </div>
                                    {item.treePlanted && (
                                        <div className="mt-3 flex items-center gap-2 bg-emerald-50 p-2 rounded-lg">
                                            <TreeDeciduous className="w-4 h-4 text-emerald-600" />
                                            <span className="text-sm text-emerald-700 font-medium">
                                                {item.treePlanted.type} Tree — {item.treePlanted.status}
                                            </span>
                                        </div>
                                    )}
                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(item.purchasedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 glass rounded-2xl">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShoppingBag className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700">No Purchases Yet</h3>
                            <p className="text-gray-500 max-w-md mx-auto mt-2">
                                Buy items from the Global Eco-Gallery to plant trees and grow your forest! 🌱
                            </p>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Chat Drawer */}
            <ChatDrawer
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                product={selectedProduct}
                seller={selectedProduct?.seller}
            />
        </div>
    );
};

export default Marketplace;
