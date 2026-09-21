import { GoogleGenerativeAI } from '@google/generative-ai';

async function testGeminiKey() {
  const apiKey = process.env.GEMINI_API_KEY || 'AQ.Ab8RN6LFciB6xV6iOcTCpzrkBR82G_ZtVm4uB-1yOew0SGdf8A';
  console.log('[Gemini Test] Testing API key length:', apiKey.length);

  const googleAI = new GoogleGenerativeAI(apiKey);
  
  const modelsToTest = [
    'gemini-3.6-flash',
    'gemini-3.1-pro-preview',
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`[Gemini Test] Attempting model ${modelName}...`);
      const model = googleAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Say hello in one word.');
      const responseText = result.response.text();
      console.log(`[Gemini Test] SUCCESS with ${modelName}:`, responseText.trim());
      return modelName;
    } catch (err: any) {
      console.warn(`[Gemini Test] Failed with ${modelName}:`, err.message || err);
    }
  }

  throw new Error('[Gemini Test] All tested models failed');
}

testGeminiKey().catch(console.error);
