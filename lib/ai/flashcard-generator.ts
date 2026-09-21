import { generateJSON } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface GeneratedFlashcardsOutput {
  flashcards: Array<{
    front: string;
    back: string;
    topic: string;
  }>;
}

export async function generateFlashcardsFromText(
  text: string,
  count: number = 10,
  topicHint?: string
): Promise<GeneratedFlashcardsOutput> {
  console.log(`[AI Server] Generating flashcards from material (${text.length} chars)...`);

  const prompt = `Source Material:\n"${text.slice(0, 8000)}"\n\nGenerate ${count} concise active-recall flashcards based strictly on this source material. Topic: ${topicHint || 'General'}`;

  return await generateJSON<GeneratedFlashcardsOutput>(prompt, SYSTEM_PROMPTS.FLASHCARD_GENERATOR);
}
