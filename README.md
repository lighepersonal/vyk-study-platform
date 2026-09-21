# AI Study Platform 🚀

A production-ready full-stack AI Study Platform built with Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM, JWT Auth, and OpenAI AI services.

Students can upload notes/documents (PDF, DOCX, TXT, Images) or paste text/YouTube links to automatically generate bite-sized lessons, quizzes, step-by-step homework assignments, active-recall flashcards, interact with a 24/7 Socratic AI Tutor, run adaptive study sessions, and manage exam preparation timelines.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14/15 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Next.js Server & API Route Handlers
- **Database**: PostgreSQL
- **ORM**: Prisma ORM v5
- **Authentication**: JWT Cookie session with `bcryptjs` password hashing & route middleware
- **AI Engine**: OpenAI API (`gpt-4o-mini`) with structured Zod schema validation & fallback generator
- **File Parsing & Storage**: `pdf-parse`, `mammoth` (DOCX), local file storage abstraction
- **Testing**: Vitest

---

## 📋 Prerequisites

- **Node.js**: v18.0.0+ (Tested on v26.7.0)
- **Package Manager**: `npm` or `pnpm`
- **PostgreSQL**: Local or remote instance (Database `study_platform`)

---

## ⚙️ Environment Variables

Create `.env` file from `.env.example`:

```bash
DATABASE_URL="postgresql://alexanderlighezan@127.0.0.1:5432/study_platform?schema=public"
AUTH_SECRET="super-secret-auth-key-32-chars-long-minimum-key"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="your_openai_api_key_here"
STORAGE_BUCKET="local-uploads"
```

> Note: If `OPENAI_API_KEY` is omitted, the platform uses an internal AI fallback generator so all lesson, quiz, homework, flashcard, and tutor functionality operates seamlessly out of the box!

---

## 🗄️ Database Setup & Migrations

1. Ensure PostgreSQL is running and database `study_platform` exists:
   ```bash
   createdb study_platform
   ```
2. Push Prisma schema:
   ```bash
   npx prisma db push
   ```
3. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```

---

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
npm start
```

---

## 🧪 Testing & Verification Commands

Run unit and integration tests:
```bash
npm test
```

Run TypeScript typecheck:
```bash
npm run typecheck
```

---

## 📌 Key Application Routes

- `/` - Landing Page & Hero
- `/signup` & `/login` - Authentication
- `/onboarding` - 4-step student onboarding wizard
- `/dashboard` - Main Study Dashboard
- `/lessons` & `/lessons/[id]` - Interactive Lesson Reader with AI Tutor
- `/quizzes` & `/quizzes/[id]` - Practice Quizzes & Scoring Evaluation
- `/homework` & `/homework/[id]` - Homework Problem Sets with Step-by-Step Solutions
- `/flashcards` - Active Recall Flip Deck with Mastery Tracking
- `/study` - Adaptive Study Mode
- `/exams` - Exam Planner & Day-by-Day AI Schedules
- `/progress` - Real Database Analytics Dashboard
- `/folders` & `/folders/[id]` - Subject Folders Organization
- `/search` - Global Multi-Entity Search
- `/settings` - Profile Preferences
