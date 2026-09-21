import { generateText } from './client';
import { SYSTEM_PROMPTS } from './prompts';

export interface TutorContext {
  educationLevel?: string;
  lessonTitle?: string;
  sourceText?: string;
  promptType?: string;
}

export async function askAITutor(
  userQuestion: string,
  context: TutorContext
): Promise<string> {
  console.log(`[AI Server] Socratic AI Tutor responding to: "${userQuestion}"...`);

  let prompt = `Student Question: "${userQuestion}"\n`;

  if (context.educationLevel) {
    prompt += `Student Education Level: ${context.educationLevel}\n`;
  }
  if (context.lessonTitle) {
    prompt += `Current Lesson: ${context.lessonTitle}\n`;
  }
  if (context.sourceText) {
    prompt += `Relevant Study Material:\n"${context.sourceText.slice(0, 3000)}"\n`;
  }

  if (context.promptType) {
    switch (context.promptType) {
      case 'explain_simply':
        prompt += `Instruction: Explain this in simple, plain language suitable for a beginner.\n`;
        break;
      case 'example':
        prompt += `Instruction: Provide a clear, real-world example illustrating this concept.\n`;
        break;
      case 'quiz_me':
        prompt += `Instruction: Ask the student a thought-provoking follow-up question to test their understanding.\n`;
        break;
      case 'hint':
        prompt += `Instruction: Provide a helpful hint without giving away the complete answer directly.\n`;
        break;
      case 'explain_why':
        prompt += `Instruction: Explain the underlying reasoning and cause-and-effect behind this.\n`;
        break;
      case 'make_harder':
        prompt += `Instruction: Present an advanced case study or harder problem statement built on this.\n`;
        break;
    }
  }

  return await generateText(prompt, SYSTEM_PROMPTS.TUTOR);
}
