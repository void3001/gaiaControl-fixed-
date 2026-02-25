import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Testing with correct model names from your API...\n');
console.log('API Key:', process.env.GEMINI_API_KEY?.substring(0, 25) + '...\n');

const modelsToTest = [
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash-latest',
    'gemini-1.5-flash',
    'gemini-1.5-pro-latest',
    'gemini-1.5-pro'
];

const testModels = async () => {
    for (const modelName of modelsToTest) {
        try {
            console.log(`📡 Testing ${modelName}...`);
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: modelName });

            const result = await model.generateContent('Say "Hello from GaiaControl!"');
            const response = await result.response;
            const text = response.text();

            console.log(`✅ SUCCESS with ${modelName}!`);
            console.log('Response:', text);
            console.log(`\n🎉 Gemini API is WORKING with ${modelName}!\n`);
            return true;
        } catch (error) {
            console.log(`❌ ${modelName} failed:`, error.message?.substring(0, 100));
        }
    }

    console.log('\n❌ All models failed.');
    return false;
};

testModels();
