import { describe, it, expect } from 'vitest';

describe('Quiz & Homework Scoring Evaluation Math', () => {
  it('should calculate accurate percentage score', () => {
    const totalQuestions = 5;
    const correctCount = 4;
    const score = (correctCount / totalQuestions) * 100;
    expect(score).toBe(80);
  });

  it('should handle zero questions safely', () => {
    const totalQuestions = 0;
    const correctCount = 0;
    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    expect(score).toBe(0);
  });
});
