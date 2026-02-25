import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Explicitly load .env from current directory
dotenv.config({ path: path.join(process.cwd(), '.env') });

const apiKey = process.env.GEMINI_API_KEY;

console.log('--- Diagnosis Start ---');
if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    console.error('❌ CRITICAL: API Key is missing or default.');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function testConnection() {
    // List of models to probe
    const modelsToTry = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-2.0-flash-exp',
        'gemini-1.5-pro'
    ];

    console.log('--- Probing Connectivity ---');

    for (const modelName of modelsToTry) {
        try {
            process.stdout.write(`👉 Testing: ${modelName.padEnd(20)} ... `);
            const model = genAI.getGenerativeModel({ model: modelName });

            // Minimal token usage test
            const result = await model.generateContent('Hi');
            const response = result.response.text();

            console.log(`✅ WORKING!`);
            console.log(`\nRECOMMENDATION: Use '${modelName}'`);

            // We exit after finding the first working one to save time/quota
            return;
        } catch (error) {
            console.log(`❌ FAILED`);

            if (error.message.includes('404')) console.log(`   Internal Status: 404 (Not Found/Region Blocked)`);
            else if (error.message.includes('429')) console.log(`   Internal Status: 429 (Quota Exceeded)`);
            else if (error.message.includes('503')) console.log(`   Internal Status: 503 (Overloaded)`);
            else console.log(`   Error: ${error.message}`);
        }
    }
    console.log('\n--- Diagnosis Complete: All models failed ---');
}

testConnection();
