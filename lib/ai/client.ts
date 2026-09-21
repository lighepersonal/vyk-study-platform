import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const openaiApiKey = process.env.OPENAI_API_KEY;
const rawGeminiKeys = process.env.GEMINI_API_KEY || '';

// Parse multiple comma-separated keys for rate-limit resilience
const geminiApiKeys = rawGeminiKeys
  .split(',')
  .map((k) => k.trim())
  .filter(Boolean);

export const googleAIInstances = geminiApiKeys.map((key) => new GoogleGenerativeAI(key));
export const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

// Official, valid Gemini models supported by Google AI Studio
const GEMINI_MODELS = [
  'gemini-1.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash-8b',
  'gemini-1.5-pro',
];

export async function generateJSON<T>(
  prompt: string,
  systemPrompt: string
): Promise<T> {
  let lastError: any = null;

  // 1. Iterate over all configured Gemini API instances (multi-key failover)
  for (const aiInstance of googleAIInstances) {
    for (const modelName of GEMINI_MODELS) {
      try {
        console.log(`[AI Server] Attempting Gemini model (${modelName})...`);
        const model = aiInstance.getGenerativeModel({ model: modelName });
        const fullPrompt = `${systemPrompt}\n\nSTRICT INSTRUCTION: Respond strictly with a valid raw JSON object matching the requested schema. Do not wrap in markdown backticks or commentary.\n\nInput Prompt:\n${prompt}`;

        const result = await model.generateContent(fullPrompt);
        const text = result
          .response.text()
          .trim()
          .replace(/^```json\s*/, '')
          .replace(/^```\s*/, '')
          .replace(/```$/, '')
          .trim();

        const parsed = JSON.parse(text) as T;
        console.log(`[AI Server] Successfully generated JSON with ${modelName}`);
        return parsed;
      } catch (err: any) {
        console.warn(`[AI Server] Gemini (${modelName}) warning:`, err.message || err);
        lastError = err;
      }
    }
  }

  // 2. Fallback to OpenAI API if configured
  if (openai) {
    try {
      console.log('[AI Server] Attempting OpenAI gpt-4o-mini...');
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              systemPrompt +
              '\nRespond STRICTLY with valid raw JSON object matching the requested schema. Do not include markdown backticks or commentary.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        console.log('[AI Server] Successfully generated JSON with OpenAI');
        return JSON.parse(content) as T;
      }
    } catch (err: any) {
      console.warn('[AI Server] OpenAI call failed:', err.message || err);
      lastError = err;
    }
  }

  const errorMessage = lastError?.message || 'AI service rate limited or unavailable.';
  throw new Error(`AI_SERVICE_ERROR: ${errorMessage}`);
}

export async function generateText(
  prompt: string,
  systemPrompt: string
): Promise<string> {
  let lastError: any = null;

  // 1. Iterate over all configured Gemini API instances (multi-key failover)
  for (const aiInstance of googleAIInstances) {
    for (const modelName of GEMINI_MODELS) {
      try {
        console.log(`[AI Server] Attempting Gemini model (${modelName})...`);
        const model = aiInstance.getGenerativeModel({ model: modelName });
        const fullPrompt = `${systemPrompt}\n\nUser Prompt:\n${prompt}`;

        const result = await model.generateContent(fullPrompt);
        const text = result.response.text().trim();
        if (text) {
          console.log(`[AI Server] Successfully generated text with ${modelName}`);
          return text;
        }
      } catch (err: any) {
        console.warn(`[AI Server] Gemini (${modelName}) warning:`, err.message || err);
        lastError = err;
      }
    }
  }

  // 2. Fallback to OpenAI API if configured
  if (openai) {
    try {
      console.log('[AI Server] Attempting OpenAI gpt-4o-mini...');
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        console.log('[AI Server] Successfully generated text with OpenAI');
        return content;
      }
    } catch (err: any) {
      console.warn('[AI Server] OpenAI call failed:', err.message || err);
      lastError = err;
    }
  }

  const errorMessage = lastError?.message || 'AI service rate limited or unavailable.';
  throw new Error(`AI_SERVICE_ERROR: ${errorMessage}`);
}
