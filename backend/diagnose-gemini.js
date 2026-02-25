import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Manually load .env to be sure
const envPath = path.resolve(process.cwd(), '.env');
console.log(`Loading .env from: ${envPath}`);
if (fs.existsSync(envPath)) {
    const envConfig = dotenv.parse(fs.readFileSync(envPath));
    for (const k in envConfig) {
        process.env[k] = envConfig[k];
    }
}

async function diagnoseGemini() {
    console.log('\n🔍 Starting Gemini API Diagnosis...\n');
    fs.writeFileSync('api_error.log', '--- Gemini Diagnosis Log ---\n');

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || !apiKey.startsWith('AIza')) {
        console.error('❌ FAIL: Invalid API Key');
        return;
    }

    console.log(`API Key: ${apiKey.substring(0, 10)}...`);

    // 1. List Available Models (via REST API)
    console.log('\n📡 Listing available models...');
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();

        if (data.models) {
            console.log('✅ Found models:');
            const modelNames = data.models.map(m => m.name.replace('models/', ''));
            console.log(modelNames.join(', '));
            fs.appendFileSync('api_error.log', `Available Models: ${modelNames.join(', ')}\n`);
        } else {
            console.error('❌ No models found in response.');
            console.error(JSON.stringify(data, null, 2));
            fs.appendFileSync('api_error.log', `ListModels Error: ${JSON.stringify(data)}\n`);
        }
    } catch (error) {
        console.error('❌ Failed to list models:', error.message);
        fs.appendFileSync('api_error.log', `ListModels Request Failed: ${error.message}\n`);
    }

    // 2. Test Generation
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelsToTest = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.0-pro'];

    console.log('\n📡 Testing generation...');

    for (const modelName of modelsToTest) {
        console.log(`\n--- Testing ${modelName} ---`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent('Return "Connected"');
            console.log(`✅ SUCCESS with ${modelName}!`);
            fs.appendFileSync('api_error.log', `SUCCESS: ${modelName}\n`);
            return;
        } catch (error) {
            console.error(`❌ FAIL with ${modelName}`);
            fs.appendFileSync('api_error.log', `[${modelName}] ERROR: ${error.message}\n`);
        }
    }
    console.log('Check api_error.log for details');
}

diagnoseGemini().catch(console.error);
