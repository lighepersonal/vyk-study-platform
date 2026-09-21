import { generateJSON } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface GeneratedHomeworkOutput {
  title: string;
  subject: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: Array<{
    order: number;
    question: string;
    questionType: 'SHORT_ANSWER' | 'MULTIPLE_CHOICE';
    hint: string;
    answer: string;
    solutionSteps: string[];
  }>;
}

export async function generateHomeworkFromText(
  text: string,
  subject: string = 'General',
  difficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium',
  questionCount: number = 5,
  titleHint?: string
): Promise<GeneratedHomeworkOutput> {
  console.log(`[AI Server] Generating homework from material (${text.length} chars)...`);

  const prompt = `Subject: ${subject}\nSource Text:\n"${text.slice(0, 8000)}"\n\nGenerate ${questionCount} homework problems with hints and step-by-step solutions based strictly on this source material. Title: ${titleHint || 'Homework Problem Set'}`;

  return await generateJSON<GeneratedHomeworkOutput>(prompt, SYSTEM_PROMPTS.HOMEWORK_GENERATOR);
}
