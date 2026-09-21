import { generateJSON } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface StudyPlanOutput {
  title: string;
  items: Array<{
    dayNumber: number;
    topic: string;
    taskType: 'LESSON' | 'QUIZ' | 'FLASHCARDS' | 'REVISION';
  }>;
}

export async function generateStudyPlanForExam(
  examName: string,
  subject: string,
  daysRemaining: number,
  topics: string[]
): Promise<StudyPlanOutput> {
  console.log(`[AI Server] Generating exam study plan for ${examName}...`);

  const numDays = Math.max(1, Math.min(daysRemaining, 14));
  const prompt = `Exam Name: ${examName}\nSubject: ${subject}\nDays Until Exam: ${daysRemaining}\nTopics to cover: ${topics.join(', ') || 'General curriculum'}\n\nGenerate a ${numDays}-day preparation schedule.`;

  return await generateJSON<StudyPlanOutput>(prompt, SYSTEM_PROMPTS.STUDY_PLANNER);
}
