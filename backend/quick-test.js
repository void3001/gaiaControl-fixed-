import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('Testing gemini-pro specifically...\n');
console.log('API Key:', process.env.GEMINI_API_KEY?.substring(0, 25) + '...\n');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

try {
    const result = await model.generateContent('Say hello');
    const response = await result.response;
    console.log('\n✅ SUCCESS!');
    console.log('Response:', response.text());
    console.log('\n🎉 Gemini API is WORKING!');
} catch (error) {
    console.log('\n❌ ERROR:', error.message);
    console.log('\nFull error details:');
    console.log('Status:', error.status);
    console.log('Error details:', JSON.stringify(error.errorDetails, null, 2));
}
