import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Querying Gemini API for available models...\n');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

try {
    console.log('Fetching model list...\n');

    // List all available models
    const models = await genAI.listModels();

    console.log('✅ SUCCESS! Found', models.length, 'models\n');
    console.log('='.repeat(60));

    // Filter for vision-capable models
    const visionModels = models.filter(m =>
        m.supportedGenerationMethods?.includes('generateContent')
    );

    console.log('\n📸 VISION-CAPABLE MODELS (can analyze images):\n');
    visionModels.forEach(model => {
        console.log('Model:', model.name);
        console.log('  Display Name:', model.displayName);
        console.log('  Description:', model.description?.substring(0, 60) + '...');
        console.log('  Methods:', model.supportedGenerationMethods?.join(', '));
        console.log('');
    });

    console.log('='.repeat(60));
    console.log('\n✅ USE THESE MODEL NAMES IN YOUR CODE:');
    visionModels.forEach(m => {
        const modelName = m.name.replace('models/', '');
        console.log('  ✓', modelName);
    });

    console.log('\n🎯 RECOMMENDED: Use the first one in the list above!');

} catch (error) {
    console.log('\n❌ ERROR:', error.message);
    console.log('\nThis usually means:');
    console.log('1. API key is invalid');
    console.log('2. Network connectivity issue');
    console.log('3. Gemini API is down');
}
