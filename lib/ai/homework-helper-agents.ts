import { generateText } from './client';

export interface MultiAgentHomeworkResult {
  question: string;
  isClear: boolean;
  clarificationText: string;
  solutionText: string;
  qaReviewText: string;
  conciseSummaryText: string;
}

/**
 * Agent 1: Clarification Agent
 * Evaluates whether the homework problem has enough context or if clarification is needed.
 */
export async function runClarificationAgent(question: string): Promise<{ isClear: boolean; text: string }> {
  console.log(`[AI Multi-Agent] Running Clarification Agent on: "${question}"...`);

  const systemPrompt = `You are an academic Clarification AI Agent. Analyze the student's homework question.
Determine if the question is clear and solvable, or if it is ambiguous and needs more details.
If clear, respond with: "CLEAR: The question is well-formulated."
If unclear, start your response with "NEED MORE DETAILS:" and list missing parameters.`;

  const response = await generateText(
    `A student asked: "${question}"\nIs the question clear?`,
    systemPrompt
  );

  const isClear = !response.toUpperCase().includes('NEED MORE DETAILS');
  return { isClear, text: response };
}

/**
 * Agent 2: Solution Agent
 * Provides step-by-step detailed derivation and solution.
 */
export async function runSolutionAgent(question: string): Promise<string> {
  console.log(`[AI Multi-Agent] Running Solution Agent...`);

  const systemPrompt = `You are an expert academic Solution AI Agent. Provide a comprehensive, step-by-step solution to the student's exact homework problem. Show all work, formulas, calculations, logical deductions, and final conclusion clearly. Do not use markdown headers (like ### or ##) or markdown asterisks (like *** or **). Use clean plain text step headings (Step 1: ..., Step 2: ..., Final Conclusion: ...) without markdown syntax symbols.`;

  return await generateText(
    `Provide a detailed, exact solution to the following homework question:\n\n"${question}"\n\nSolution:`,
    systemPrompt
  );
}

/**
 * Agent 3: Quality Assurance Agent
 * Audits the solution for accuracy, mathematical correctness, completeness, and edge cases.
 */
export async function runQualityAssuranceAgent(question: string, solution: string): Promise<string> {
  console.log(`[AI Multi-Agent] Running Quality Assurance Agent...`);

  const systemPrompt = `You are a strict Quality Assurance Academic Auditor Agent. Review the detailed solution for accuracy, unit correctness, logical consistency, and potential oversights. State if the solution passes quality checks.`;

  return await generateText(
    `Review the following solution for accuracy and completeness:\n\nQuestion: "${question}"\n\nSolution:\n${solution}\n\nReview:`,
    systemPrompt
  );
}

/**
 * Agent 4: Concise Answer Agent
 * Summarizes the audited solution into a direct, 1-2 sentence executive answer.
 */
export async function runConciseAnswerAgent(solution: string): Promise<string> {
  console.log(`[AI Multi-Agent] Running Concise Answer Agent...`);

  const systemPrompt = `You are a Concise Summary AI Agent. Provide a direct, clear summary answer derived from the detailed solution.`;

  return await generateText(
    `Provide a concise summary of the following detailed solution:\n\n${solution}\n\nConcise Summary:`,
    systemPrompt
  );
}

/**
 * Full Multi-Agent Homework Helper Orchestrator Pipeline
 * Runs Clarification -> Solution -> Quality Assurance -> Concise Summary
 */
export async function runHomeworkHelperPipeline(question: string): Promise<MultiAgentHomeworkResult> {
  // Step 1: Clarification Agent
  const clarification = await runClarificationAgent(question);

  if (!clarification.isClear) {
    return {
      question,
      isClear: false,
      clarificationText: clarification.text,
      solutionText: '',
      qaReviewText: '',
      conciseSummaryText: '',
    };
  }

  // Step 2: Solution Agent
  const solutionText = await runSolutionAgent(question);

  // Step 3 & 4: QA Agent & Concise Answer Agent
  const [qaReviewText, conciseSummaryText] = await Promise.all([
    runQualityAssuranceAgent(question, solutionText),
    runConciseAnswerAgent(solutionText),
  ]);

  return {
    question,
    isClear: true,
    clarificationText: clarification.text,
    solutionText,
    qaReviewText,
    conciseSummaryText,
  };
}
