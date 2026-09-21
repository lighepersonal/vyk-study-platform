import { generateJSON } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface GeneratedLessonOutput {
  title: string;
  description: string;
  summary: string;
  objectives: string[];
  estimatedMinutes: number;
  sections: Array<{
    order: number;
    title: string;
    content: string;
    concept: string;
    example: string;
    keyTerms: string[];
  }>;
  knowledgeChecks: Array<{
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  }>;
}

export async function generateLessonFromText(
  text: string,
  customTitle?: string
): Promise<GeneratedLessonOutput> {
  console.log(`[AI Server] Generating lesson from material (${text.length} chars)...`);

  const prompt = `Source Material:\n"${text.slice(0, 8000)}"\n\nGenerate a complete, highly educational structured lesson based strictly on this source material.${
    customTitle ? ` Preferred title: "${customTitle}"` : ''
  }`;

  return await generateJSON<GeneratedLessonOutput>(prompt, SYSTEM_PROMPTS.LESSON_GENERATOR);
}
