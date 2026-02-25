import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bluetooth, BluetoothOff, AlertCircle } from 'lucide-react';

const BluetoothConnector = ({ onDataReceived }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [device, setDevice] = useState(null);
    const [error, setError] = useState('');
    const [isSupported, setIsSupported] = useState(true);

    useEffect(() => {
        // Check if Web Bluetooth is supported
        if (!navigator.bluetooth) {
            setIsSupported(false);
            setError('Web Bluetooth API is not supported in this browser. Please use Chrome or Edge.');
        }
    }, []);

    const connectToDevice = async () => {
        try {
            setError('');

            // Request Bluetooth device with Environmental Sensing Service
            const device = await navigator.bluetooth.requestDevice({
                filters: [{ services: ['environmental_sensing'] }]
            });

            setDevice(device);

            // Connect to GATT server
            const server = await device.gatt.connect();
            setIsConnected(true);

            // Get Environmental Sensing Service (UUID: 0x181A)
            const service = await server.getPrimaryService('environmental_sensing');

            // Try to get characteristics for CO2 or similar readings
            // Note: Standard Environmental Sensing includes via UUIDs:
            // 0x2A6E (Temp), 0x2A6F (Humidity). 
            // CO2 is often custom or part of 'Pollution' profiles.
            // We will attempt to subscribe to ANY characteristic that supports notify

            const characteristics = await service.getCharacteristics();

            for (const char of characteristics) {
                if (char.properties.notify) {
                    await char.startNotifications();
                    char.addEventListener('characteristicvaluechanged', handleCharacteristicValueChanged);
                }
            }

            // Clean up on disconnect
            device.addEventListener('gattserverdisconnected', () => {
                setIsConnected(false);
                setDevice(null);
            });

        } catch (err) {
            console.error('Bluetooth connection error:', err);
            setError(err.message || 'Failed to connect to device');
            setIsConnected(false);
        }
    };

    const handleCharacteristicValueChanged = (event) => {
        const value = event.target.value;
        // Basic parsing example - assuming standard Little Endian format
        // In a production app, you'd parse specific UUIDs differently
        const dataView = new DataView(value.buffer);

        // Simulating mapping raw bytes to reasonable values for the dashboard
        // Real sensors would need specific parsing per characteristic UUID
        const rawValue = dataView.getUint8(0);

        const sensorData = {
            co2: 400 + (rawValue * 2), // Map byte to mock realistic CO2 range
            o2: 21 - (rawValue / 100),
            aqi: rawValue,
            timestamp: new Date().toISOString()
        };
        onDataReceived(sensorData);
    };

    const disconnect = () => {
        if (device && device.gatt.connected) {
            device.gatt.disconnect();
        }
        setIsConnected(false);
        setDevice(null);
    };

    if (!isSupported) {
        return (
            <div className="glass rounded-xl p-4 border-l-4 border-orange-500">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-gray-800">Bluetooth Not Supported</p>
                        <p className="text-xs text-gray-600 mt-1">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    {isConnected ? (
                        <Bluetooth className="w-5 h-5 text-blue-500" />
                    ) : (
                        <BluetoothOff className="w-5 h-5 text-gray-400" />
                    )}
                    <span className="font-semibold text-gray-700">Bluetooth Sensor</span>
                </div>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'} animate-pulse`} />
            </div>

            {error && (
                <div className="mb-3 bg-red-50 border border-red-200 rounded-lg p-2">
                    <p className="text-xs text-red-700">{error}</p>
                </div>
            )}

            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={isConnected ? disconnect : connectToDevice}
                className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-colors ${isConnected
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
            >
                {isConnected ? 'Disconnect' : 'Connect Device'}
            </motion.button>

            {isConnected && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-green-600 mt-2 text-center"
                >
                    ✓ Receiving live sensor data
                </motion.p>
            )}
        </div>
    );
};

export default BluetoothConnector;
