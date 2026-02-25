import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const testGeminiAPI = async () => {
    console.log('🔍 Testing Gemini API with new key...\n');
    console.log('API Key:', process.env.GEMINI_API_KEY?.substring(0, 20) + '...\n');

    const modelsToTest = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-1.5-pro',
        'gemini-pro'
    ];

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
            console.log(`\n🎉 Gemini API is connected and working with ${modelName}!`);

            return true;
        } catch (error) {
            console.log(`❌ ${modelName} failed:`, error.message);

            if (error.message.includes('quota') || error.message.includes('429')) {
                console.log('   → Quota exhausted, trying next model...\n');
            } else if (error.message.includes('404')) {
                console.log('   → Model not available, trying next...\n');
            } else if (error.message.includes('API key not valid')) {
                console.log('\n⚠️ INVALID API KEY - No point trying other models');
                return false;
            } else {
                console.log('   → Error, trying next...\n');
            }
        }
    }

    console.log('\n❌ All models failed. Check quota or upgrade to paid tier.');
    return false;
};

testGeminiAPI();
