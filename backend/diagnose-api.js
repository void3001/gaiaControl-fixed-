import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const apiKey = process.env.GEMINI_API_KEY;

console.log('=== GEMINI API DIAGNOSTIC ===\n');
console.log(`API Key Found: ${apiKey ? 'YES (' + apiKey.substring(0, 10) + '...)' : 'NO'}`);

if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    console.error('\n❌ API Key is missing or placeholder\n');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

const modelsToTest = [
    'gemini-1.5-flash',
    'gemini-1.5-flash-8b',
    'gemini-1.5-pro',
    'gemini-2.0-flash-exp'
];

async function testModel(modelName) {
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say OK');
        const text = result.response.text();
        return { success: true, response: text.trim() };
    } catch (error) {
        let errorType = 'UNKNOWN';
        let details = error.message;

        if (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED')) {
            errorType = 'QUOTA_EXCEEDED';
            details = 'Rate limit hit - wait 60 seconds';
        } else if (error.message.includes('404') || error.message.includes('NOT_FOUND')) {
            errorType = 'MODEL_NOT_FOUND';
            details = 'Model unavailable in your region';
        } else if (error.message.includes('403') || error.message.includes('PERMISSION_DENIED')) {
            errorType = 'INVALID_KEY';
            details = 'API key is invalid or lacks permissions';
        }

        return { success: false, errorType, details };
    }
}

async function runDiagnostics() {
    console.log('\n--- Testing Models ---\n');

    let workingModel = null;

    for (const modelName of modelsToTest) {
        process.stdout.write(`Testing ${modelName.padEnd(25)} ... `);
        const result = await testModel(modelName);

        if (result.success) {
            console.log(`✅ WORKING`);
            console.log(`   Response: "${result.response}"`);
            workingModel = modelName;
            break;
        } else {
            console.log(`❌ ${result.errorType}`);
            console.log(`   Details: ${result.details}`);
        }

        // Small delay to avoid hammering the API
        await new Promise(r => setTimeout(r, 1000));
    }

    console.log('\n=== DIAGNOSIS COMPLETE ===\n');

    if (workingModel) {
        console.log(`✅ RECOMMENDATION: Use model "${workingModel}"`);
    } else {
        console.log(`❌ ALL MODELS FAILED`);
        console.log(`   Likely cause: Free tier quota exhausted`);
        console.log(`   Solution: Wait 5-10 minutes, or upgrade to paid tier`);
    }
}

runDiagnostics();
