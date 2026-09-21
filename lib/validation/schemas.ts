import { z } from 'zod';

export const SignupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    agreedToTerms: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const OnboardingSchema = z.object({
  educationLevel: z.string().min(1, 'Please select your education level'),
  primarySubject: z.string().min(1, 'Please select what you study most'),
  referralSource: z.string().optional(),
  nextExamDate: z.string().optional(),
});

export const PasteTextSchema = z.object({
  name: z.string().min(1, 'Title is required'),
  content: z.string().min(20, 'Text content must be at least 20 characters'),
  folderId: z.string().optional(),
});

export const YoutubeInputSchema = z.object({
  name: z.string().min(1, 'Title is required'),
  url: z.string().url('Invalid URL').includes('youtube.com', { message: 'Must be a valid YouTube URL' }).or(z.string().url().includes('youtu.be')),
  folderId: z.string().optional(),
});

export const GenerateLessonSchema = z.object({
  documentId: z.string().optional(),
  folderId: z.string().optional(),
  title: z.string().optional(),
  topic: z.string().optional(),
});

export const GenerateQuizSchema = z.object({
  documentId: z.string().optional(),
  lessonId: z.string().optional(),
  folderId: z.string().optional(),
  title: z.string().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
  questionCount: z.number().min(1).max(20).default(5),
  questionType: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'MIXED']).default('MULTIPLE_CHOICE'),
});

export const GenerateHomeworkSchema = z.object({
  documentId: z.string().optional(),
  lessonId: z.string().optional(),
  folderId: z.string().optional(),
  title: z.string().optional(),
  subject: z.string().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
  questionCount: z.number().min(1).max(10).default(5),
});

export const GenerateFlashcardsSchema = z.object({
  documentId: z.string().optional(),
  lessonId: z.string().optional(),
  folderId: z.string().optional(),
  count: z.number().min(3).max(30).default(10),
});

export const TutorQuerySchema = z.object({
  lessonId: z.string().optional(),
  question: z.string().min(1, 'Question cannot be empty'),
  promptType: z.enum(['explain_simply', 'example', 'quiz_me', 'hint', 'explain_why', 'make_harder', 'custom']).default('custom'),
});

export const QuizAttemptSchema = z.object({
  quizId: z.string(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedAnswer: z.string(),
    })
  ),
  durationSeconds: z.number().default(0),
});

export const HomeworkAttemptSchema = z.object({
  homeworkId: z.string(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      userAnswer: z.string(),
    })
  ),
});

export const ExamSchema = z.object({
  name: z.string().min(1, 'Exam name is required'),
  subject: z.string().min(1, 'Subject is required'),
  examDate: z.string().min(1, 'Exam date is required'),
  topics: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

export const FolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required'),
  description: z.string().optional(),
  color: z.string().optional(),
  parentId: z.string().optional(),
});
