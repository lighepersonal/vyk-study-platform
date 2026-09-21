import { generateJSON } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface GeneratedQuizOutput {
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: Array<{
    order: number;
    question: string;
    questionType: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

export async function generateQuizFromText(
  text: string,
  difficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium',
  questionCount: number = 5,
  titleHint?: string
): Promise<GeneratedQuizOutput> {
  console.log(`[AI Server] Generating quiz from material (${text.length} chars)...`);

  const prompt = `Source Material:\n"${text.slice(0, 8000)}"\n\nGenerate a ${difficulty} difficulty quiz with ${questionCount} questions based strictly on the provided study material. Title hint: ${titleHint || 'Material Quiz'}`;

  return await generateJSON<GeneratedQuizOutput>(prompt, SYSTEM_PROMPTS.QUIZ_GENERATOR);
}
