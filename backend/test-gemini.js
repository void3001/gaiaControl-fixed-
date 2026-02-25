import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function testGeminiAPI() {
    console.log('\n🔍 Testing Gemini API Configuration...\n');

    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
        console.error('❌ GEMINI_API_KEY not found in .env file');
        process.exit(1);
    }

    if (process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.error('❌ GEMINI_API_KEY is still set to placeholder value');
        console.log('Please get your API key from: https://ai.google.dev');
        process.exit(1);
    }

    console.log('✅ API Key found in environment');
    console.log(`Key preview: ${process.env.GEMINI_API_KEY.substring(0, 10)}...`);

    try {
        // Initialize Gemini
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        console.log('\n📡 Sending test request to Gemini API...');

        // Simple text test
        const result = await model.generateContent('Say "API is working!" if you can read this.');
        const response = result.response.text();

        console.log('\n✅ SUCCESS! Gemini API is working correctly!');
        console.log(`Response: ${response}`);
        console.log('\n🎉 Your API key is valid and the integration is ready!');

    } catch (error) {
        console.error('\n❌ ERROR: Failed to connect to Gemini API');
        console.error('Error details:', error.message);

        if (error.message.includes('API_KEY_INVALID')) {
            console.log('\n💡 The API key appears to be invalid. Please check:');
            console.log('   1. Copy the key exactly from https://ai.google.dev');
            console.log('   2. Make sure there are no extra spaces');
            console.log('   3. The key should start with "AIza"');
        }

        process.exit(1);
    }
}

testGeminiAPI();
