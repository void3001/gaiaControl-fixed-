import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Wifi, WifiOff, Wind, Activity, Droplets, LogOut, MessageCircle, TreeDeciduous } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PollutionMap from '../components/PollutionMap';
import XPDisplay from '../components/XPDisplay';
import BluetoothConnector from '../components/BluetoothConnector';
import LevelUpModal from '../components/LevelUpModal';
import XPFloatingIndicator from '../components/XPFloatingIndicator';
import api from '../utils/api';
import DailyChallenges from '../components/DailyChallenges';
import PollutionChart from '../components/PollutionChart';
import { Link, useNavigate } from 'react-router-dom';
import { useXP } from '../contexts/XPContext';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { updateChallengeProgress } = useXP();
    const [dataSource, setDataSource] = useState('simulation'); // 'simulation' or 'bluetooth'
    const [userLocation, setUserLocation] = useState(null);
    const [pollutionData, setPollutionData] = useState(null);
    const [locationError, setLocationError] = useState('');
    const [isTracking, setIsTracking] = useState(true); // Auto-enable tracking

    // Auto-start location tracking on mount
    useEffect(() => {
        if (navigator.geolocation) {
            setIsTracking(true);
        }
    }, []);

    // Live Location Tracking
    useEffect(() => {
        let watchId;
        if (isTracking && navigator.geolocation) {
            watchId = navigator.geolocation.watchPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                    setLocationError('');
                },
                (error) => {
                    console.error('Location tracking error:', error);
                    let msg = 'GPS Error. ';
                    switch (error.code) {
                        case 1: msg += 'Permission denied. Please enable location.'; break;
                        case 2: msg += 'Position unavailable. Check GPS signal.'; break;
                        case 3: msg += 'Timeout. Retrying...'; break;
                        default: msg += 'Unknown error.';
                    }
                    setLocationError(msg);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }
            );
        }
        return () => {
            if (watchId) navigator.geolocation.clearWatch(watchId);
        };
    }, [isTracking]);

    useEffect(() => {
        if (dataSource === 'simulation') {
            fetchSimulatedData();
            const interval = setInterval(fetchSimulatedData, 5000);
            return () => clearInterval(interval);
        }
    }, [dataSource, userLocation]);

    const fetchSimulatedData = async () => {
        try {
            const lat = userLocation?.lat || 28.6139; // Default to Delhi
            const lng = userLocation?.lng || 77.2090;

            const { data } = await api.get(`/pollution/location?lat=${lat}&lng=${lng}`);
            setPollutionData(data);
            updateChallengeProgress('check_aqi', 1);
        } catch (error) {
            console.error('Error fetching pollution data:', error);
        }
    };

    const toggleLocationTracking = () => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser');
            return;
        }

        if (isTracking) {
            setIsTracking(false);
            setUserLocation(null); // Optional: clear location on stop
        } else {
            setIsTracking(true);
            setLocationError('Requesting permission for live tracking...');
        }
    };

    const handleBluetoothData = (sensorData) => {
        setPollutionData({
            ...sensorData,
            level: sensorData.aqi > 150 ? 'intense' : sensorData.aqi > 100 ? 'moderate' : 'good'
        });
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 'good':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'moderate':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'intense':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-eco-light via-white to-eco-100 relative overflow-hidden">
            <LevelUpModal />

            {/* Header */}
            <motion.header
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="glass-intense border-b border-gray-200 sticky top-0 z-40"
            >
                <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-eco-dark to-eco-500 rounded-2xl flex items-center justify-center">
                                <Activity className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-eco-dark">GaiaControl</h1>
                                <p className="text-xs text-gray-600">Welcome, {user?.username}!</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <Link to="/marketplace">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-4 py-2 bg-eco-500 text-white rounded-xl font-medium text-sm hover:bg-eco-600 transition-colors shadow-md"
                                >
                                    Marketplace
                                </motion.button>
                            </Link>
                            <Link to="/trees">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium text-sm hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md flex items-center gap-2"
                                >
                                    <TreeDeciduous className="w-4 h-4" />
                                    My Forest
                                </motion.button>
                            </Link>
                            <Link to="/history">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-4 py-2 bg-white text-eco-600 border border-eco-200 rounded-xl font-medium text-sm hover:bg-eco-50 transition-colors shadow-sm"
                                >
                                    History
                                </motion.button>
                            </Link>
                            <Link to="/inbox">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-4 py-2 bg-white text-eco-600 border border-eco-200 rounded-xl font-medium text-sm hover:bg-eco-50 transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Inbox
                                </motion.button>
                            </Link>
                            <Link to="/leaderboard">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-4 py-2 bg-white text-eco-600 border border-eco-200 rounded-xl font-medium text-sm hover:bg-eco-50 transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <Activity className="w-4 h-4" />
                                    Leaderboard
                                </motion.button>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                    </div>
                </div>
            </motion.header>

            {/* Main Content */}
            <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Hero XP Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full"
                >
                    <XPDisplay />
                </motion.section>

                {/* Controls Section - Horizontal Layout */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                    {/* Data Source Toggle */}
                    <div className="glass rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="font-bold text-lg text-eco-dark mb-4 flex items-center gap-2">
                            <Wind className="w-5 h-5 text-eco-600" />
                            Data Source
                        </h3>

                        <div className="flex gap-3 mb-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setDataSource('simulation')}
                                className={`flex-1 py-4 px-3 rounded-xl text-sm font-bold transition-all relative overflow-hidden group ${dataSource === 'simulation'
                                    ? 'bg-gradient-to-br from-eco-400 to-eco-600 text-white shadow-lg shadow-eco-500/30'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-1 relative z-10">
                                    <Wifi className={`w-5 h-5 ${dataSource === 'simulation' ? 'text-white' : 'text-gray-400 group-hover:text-eco-500'}`} />
                                    <span>Simulation</span>
                                </div>
                                {dataSource === 'simulation' && (
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                )}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setDataSource('bluetooth')}
                                className={`flex-1 py-4 px-3 rounded-xl text-sm font-bold transition-all relative overflow-hidden group ${dataSource === 'bluetooth'
                                    ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-1 relative z-10">
                                    <WifiOff className={`w-5 h-5 ${dataSource === 'bluetooth' ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
                                    <span>Bluetooth</span>
                                </div>
                                {dataSource === 'bluetooth' && (
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                )}
                            </motion.button>
                        </div>

                        {dataSource === 'bluetooth' && (
                            <BluetoothConnector onDataReceived={handleBluetoothData} />
                        )}
                    </div>

                    {/* Location Control */}
                    <div className="glass rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="font-bold text-lg text-eco-dark mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-eco-600" />
                            Location
                        </h3>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={toggleLocationTracking}
                            className="w-full py-4 px-4 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-blue-500/30 transition-all relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <div className="relative flex items-center justify-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isTracking ? 'bg-red-400' : 'bg-white'}`}></span>
                                    <span className={`relative inline-flex rounded-full h-3 w-3 ${isTracking ? 'bg-red-500' : 'bg-white'}`}></span>
                                </span>
                                {isTracking ? 'Stop Tracking' : 'Start Live Tracking'}
                            </div>
                        </motion.button>

                        {locationError && (
                            <p className="text-xs text-red-600 mt-3 p-2 bg-red-50 rounded-lg">{locationError}</p>
                        )}

                        {userLocation && (
                            <div className="mt-4 p-3 bg-eco-50 rounded-lg">
                                <p className="text-xs text-gray-700 font-semibold mb-1">Current Position:</p>
                                <p className="text-xs text-gray-600">📍 {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}</p>
                            </div>
                        )}
                    </div>

                    {/* Daily Challenges */}
                    <DailyChallenges />
                </motion.section>

                {/* Charts & Graphs */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="w-full"
                >
                    <PollutionChart />
                </motion.section>

                {/* Map Section - Full Width with Generous Spacing */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="w-full"
                >
                    <div className="glass-intense rounded-3xl p-8 shadow-2xl">
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold text-eco-dark mb-2">🌍 Pollution Heatmap</h2>
                            <p className="text-gray-600">Live environmental monitoring across regions</p>
                        </div>

                        <div className="h-[500px] rounded-2xl overflow-hidden shadow-lg border-4 border-white/50">
                            <PollutionMap userLocation={userLocation} />
                        </div>

                        <div className="mt-6 flex items-center justify-center gap-8 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 bg-green-500 rounded-full shadow-md"></div>
                                <span className="text-gray-700 font-medium">Good</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 bg-yellow-500 rounded-full shadow-md"></div>
                                <span className="text-gray-700 font-medium">Moderate</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 bg-red-500 rounded-full shadow-md"></div>
                                <span className="text-gray-700 font-medium">Intense</span>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* Current Readings - Detailed Cards */}
                {
                    pollutionData && (
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="w-full"
                        >
                            <h2 className="text-2xl font-bold text-eco-dark mb-6">📊 Current Environmental Readings</h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* AQI Card */}
                                <motion.div
                                    whileHover={{ scale: 1.02, y: -4 }}
                                    className={`glass-intense rounded-2xl p-6 shadow-lg border-2 ${getLevelColor(pollutionData.level)}`}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg">Air Quality Index</h3>
                                        <Wind className="w-6 h-6" />
                                    </div>
                                    <p className="text-5xl font-bold mb-2">{pollutionData.aqi}</p>
                                    <p className="text-sm uppercase font-semibold tracking-wide">{pollutionData.level}</p>
                                </motion.div>

                                {/* CO2 Card */}
                                <motion.div
                                    whileHover={{ scale: 1.02, y: -4 }}
                                    className="glass-intense rounded-2xl p-6 shadow-lg border-2 border-gray-200 bg-gradient-to-br from-orange-50 to-white"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg text-gray-700">Carbon Dioxide</h3>
                                        <Activity className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <p className="text-5xl font-bold mb-2 text-orange-600">{pollutionData.co2}</p>
                                    <p className="text-sm text-gray-600 font-medium">ppm (parts per million)</p>
                                </motion.div>

                                {/* O2 Card */}
                                <motion.div
                                    whileHover={{ scale: 1.02, y: -4 }}
                                    className="glass-intense rounded-2xl p-6 shadow-lg border-2 border-gray-200 bg-gradient-to-br from-blue-50 to-white"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg text-gray-700">Oxygen Level</h3>
                                        <Droplets className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <p className="text-5xl font-bold mb-2 text-blue-600">{pollutionData.o2}%</p>
                                    <p className="text-sm text-gray-600 font-medium">percentage in air</p>
                                </motion.div>
                            </div>
                        </motion.section>
                    )
                }
            </div >
        </div >
    );
};

export default Dashboard;
