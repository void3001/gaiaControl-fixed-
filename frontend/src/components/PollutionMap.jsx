import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import api from '../utils/api';

// Component to handle map centering
const MapController = ({ center }) => {
    const map = useMap();

    useEffect(() => {
        if (center) {
            map.flyTo(center, 10, { duration: 1.5 });
        }
    }, [center, map]);

    return null;
};

const PollutionMap = ({ userLocation }) => {
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [center, setCenter] = useState([20.5937, 78.9629]); // India center

    useEffect(() => {
        fetchHeatmapData();
    }, []);

    useEffect(() => {
        if (userLocation) {
            setCenter([userLocation.lat, userLocation.lng]);
        }
    }, [userLocation]);

    const fetchHeatmapData = async () => {
        try {
            const { data } = await api.get('/pollution/heatmap');
            setHeatmapData(data);
        } catch (error) {
            console.error('Error fetching heatmap data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getColor = (level) => {
        switch (level) {
            case 'good':
                return '#4CAF50'; // Green
            case 'moderate':
                return '#FFC107'; // Yellow
            case 'intense':
                return '#F44336'; // Red
            default:
                return '#9E9E9E'; // Gray
        }
    };

    const getRadius = (intensity) => {
        return 5 + intensity * 15; // 5-20 radius
    };

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-eco-50 rounded-2xl">
                <div className="text-center">
                    <div className="animate-spin w-12 h-12 border-4 border-eco-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading pollution data...</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full rounded-2xl overflow-hidden shadow-lg"
        >
            <MapContainer
                center={center}
                zoom={5}
                style={{ height: '100%', width: '100%' }}
                className="rounded-2xl"
            >
                <MapController center={userLocation ? [userLocation.lat, userLocation.lng] : null} />

                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {heatmapData.map((point, index) => (
                    <CircleMarker
                        key={index}
                        center={[point.lat, point.lng]}
                        radius={getRadius(point.intensity)}
                        pathOptions={{
                            fillColor: getColor(point.level),
                            fillOpacity: 0.6,
                            color: getColor(point.level),
                            weight: 2,
                            opacity: 0.8,
                        }}
                    >
                        <Popup>
                            <div className="text-sm">
                                {point.city && <p className="font-bold text-eco-600 mb-1">📍 {point.city}</p>}
                                <p className="font-semibold mb-1">Pollution Level: {point.level.toUpperCase()}</p>
                                <p>AQI: {point.aqi}</p>
                                <p>CO₂: {point.co2} ppm</p>
                                <p>O₂: {point.o2}%</p>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}

                {userLocation && (
                    <CircleMarker
                        center={[userLocation.lat, userLocation.lng]}
                        radius={8}
                        pathOptions={{
                            fillColor: '#2196F3',
                            fillOpacity: 1,
                            color: '#fff',
                            weight: 2,
                        }}
                    >
                        <Popup>
                            <div className="text-sm font-semibold">
                                📍 Your Location
                            </div>
                        </Popup>
                    </CircleMarker>
                )}
            </MapContainer>
        </motion.div>
    );
};

export default PollutionMap;
