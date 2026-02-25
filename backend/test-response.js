import dotenv from 'dotenv';
dotenv.config();

// Test the mock detection with a sample filename
const MOCK_DATABASE = {
    calculator: [
        {
            name: "Casio JS-20WK Desktop Calculator",
            category: "Calculator",
            condition: "Excellent",
            age: "1 year",
            estimatedValue: 1245,
            co2Saved: 0.6,
            specs: "12-digit display, Dual power (solar + battery), Tax calculation, Large keys",
            description: "Professional desktop calculator with large display. Perfect for office or home use. Excellent condition."
        }
    ]
};

function detectAndAnalyze(filename) {
    const filenameLower = filename.toLowerCase();

    if (filenameLower.includes('calc')) {
        return MOCK_DATABASE.calculator[0];
    }

    return MOCK_DATABASE.calculator[0];
}

const mockData = detectAndAnalyze('calculator.jpg');

const response = {
    imageUrl: '/uploads/test.jpg',
    product: {
        name: mockData.name || 'Unknown Device',
        category: mockData.category || 'Electronics',
        condition: mockData.condition || 'Good',
        brand: mockData.name?.split(' ')[0] || 'Generic',
        estimatedAge: mockData.age || 'Unknown'
    },
    condition: {
        overall: mockData.condition || 'Good',
        details: mockData.description || 'No description available'
    },
    value: {
        estimated: mockData.estimatedValue || 0,
        range: {
            min: Math.round((mockData.estimatedValue || 0) * 0.8),
            max: Math.round((mockData.estimatedValue || 0) * 1.2)
        }
    },
    environmental: {
        co2Saved: mockData.co2Saved || 0,
        impact: (mockData.co2Saved || 0) > 20 ? 'high' : (mockData.co2Saved || 0) > 5 ? 'medium' : 'low'
    },
    specifications: mockData.specs || 'No specifications available',
    age: mockData.age || 'Unknown',
    dataSource: 'Smart Mock Detection',
    recommendations: {
        action: 'Consider selling this item!',
        markets: [
            { name: 'OLX India', url: 'https://www.olx.in/', commission: '0% fees' }
        ],
        tips: ['Take clear photos']
    }
};

console.log(JSON.stringify(response, null, 2));
