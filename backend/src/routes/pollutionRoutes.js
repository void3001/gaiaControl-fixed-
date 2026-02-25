import express from 'express';

const router = express.Router();

// Major Indian cities with realistic pollution data ranges
const CITIES = [
    { lat: 28.6139, lng: 77.2090, name: 'Delhi', baseAQI: 180, variance: 50 },
    { lat: 19.0760, lng: 72.8777, name: 'Mumbai', baseAQI: 130, variance: 40 },
    { lat: 12.9716, lng: 77.5946, name: 'Bangalore', baseAQI: 110, variance: 35 },
    { lat: 13.0827, lng: 80.2707, name: 'Chennai', baseAQI: 95, variance: 30 },
    { lat: 22.5726, lng: 88.3639, name: 'Kolkata', baseAQI: 155, variance: 45 },
    { lat: 17.3850, lng: 78.4867, name: 'Hyderabad', baseAQI: 120, variance: 35 },
    { lat: 18.5204, lng: 73.8567, name: 'Pune', baseAQI: 115, variance: 35 },
    { lat: 23.0225, lng: 72.5714, name: 'Ahmedabad', baseAQI: 140, variance: 40 }
];

// Get time-based multiplier for realistic variation
const getTimeMultiplier = () => {
    const hour = new Date().getHours();

    // Morning rush (6-9 AM): +20%
    if (hour >= 6 && hour < 9) return 1.20;

    // Evening rush (6-9 PM): +25%
    if (hour >= 18 && hour < 21) return 1.25;

    // Afternoon (12-3 PM): -10%
    if (hour >= 12 && hour < 15) return 0.90;

    // Night (11 PM - 5 AM): -15%
    if (hour >= 23 || hour < 5) return 0.85;

    // Normal hours
    return 1.0;
};

// Calculate pollution level from AQI
const getLevel = (aqi) => {
    if (aqi > 200) return 'intense';
    if (aqi > 100) return 'moderate';
    return 'good';
};

// Calculate intensity (0-1 scale) from AQI
const getIntensity = (aqi) => {
    return Math.min(aqi / 300, 1);
};

// Generate realistic AQI for a city
const generateCityAQI = (city) => {
    const timeMultiplier = getTimeMultiplier();
    const randomVariation = (Math.random() - 0.5) * 0.3; // ±15%
    const aqi = Math.round(city.baseAQI * timeMultiplier * (1 + randomVariation));

    return Math.max(50, Math.min(350, aqi)); // Clamp between 50-350
};

// Generate CO2 from AQI
const getCO2FromAQI = (aqi) => {
    // Base CO2 is 410 ppm, increases with pollution
    return Math.round(410 + (aqi / 300) * 90); // Range: 410-500 ppm
};

// Generate O2 from AQI
const getO2FromAQI = (aqi) => {
    // Normal is 21%, decreases slightly with pollution
    return (21 - (aqi / 300) * 0.5).toFixed(1); // Range: 21.0-20.5%
};

// Generate simulated pollution heatmap data
const generateHeatmapData = () => {
    const heatmapPoints = [];

    CITIES.forEach(city => {
        const cityAQI = generateCityAQI(city);
        const level = getLevel(cityAQI);
        const intensity = getIntensity(cityAQI);

        // Create main city marker
        heatmapPoints.push({
            lat: city.lat,
            lng: city.lng,
            aqi: cityAQI,
            co2: getCO2FromAQI(cityAQI),
            o2: parseFloat(getO2FromAQI(cityAQI)),
            level,
            intensity,
            city: city.name
        });

        // Create scattered pollution points around city (for heatmap effect)
        for (let i = 0; i < 8; i++) {
            const offsetLat = (Math.random() - 0.5) * 0.3;
            const offsetLng = (Math.random() - 0.5) * 0.3;
            const variance = (Math.random() - 0.5) * 0.4; // ±20% from city average
            const pointAQI = Math.round(cityAQI * (1 + variance));

            heatmapPoints.push({
                lat: city.lat + offsetLat,
                lng: city.lng + offsetLng,
                aqi: Math.max(50, Math.min(350, pointAQI)),
                co2: getCO2FromAQI(pointAQI),
                o2: parseFloat(getO2FromAQI(pointAQI)),
                level: getLevel(pointAQI),
                intensity: getIntensity(pointAQI),
                city: `${city.name} Region`
            });
        }
    });

    return heatmapPoints;
};

// Find nearest city to given coordinates
const findNearestCity = (lat, lng) => {
    let nearest = CITIES[0];
    let minDistance = Infinity;

    CITIES.forEach(city => {
        const distance = Math.sqrt(
            Math.pow(city.lat - lat, 2) + Math.pow(city.lng - lng, 2)
        );

        if (distance < minDistance) {
            minDistance = distance;
            nearest = city;
        }
    });

    return nearest;
};

// Get heatmap data
router.get('/heatmap', (req, res) => {
    try {
        const data = generateHeatmapData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get pollution data for specific location
router.get('/location', (req, res) => {
    try {
        const { lat, lng } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ message: 'Latitude and longitude required' });
        }

        // Find nearest city and generate realistic data
        const nearestCity = findNearestCity(parseFloat(lat), parseFloat(lng));
        const aqi = generateCityAQI(nearestCity);

        const data = {
            lat: parseFloat(lat),
            lng: parseFloat(lng),
            aqi,
            co2: getCO2FromAQI(aqi),
            o2: parseFloat(getO2FromAQI(aqi)),
            level: getLevel(aqi),
            nearestCity: nearestCity.name,
            timestamp: new Date()
        };

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
