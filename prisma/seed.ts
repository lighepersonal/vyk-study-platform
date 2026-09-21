import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'student@example.com';
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (!existingUser) {
    const passwordHash = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
      data: {
        email,
        name: 'Demo Student',
        passwordHash,
        onboardingCompleted: true,
        profile: {
          create: {
            educationLevel: 'Undergrad',
            primarySubject: 'Computer Science',
          },
        },
        progress: {
          create: {
            lessonsCompleted: 1,
            questionsAnswered: 5,
            quizAvg: 85.0,
            homeworkAvg: 90.0,
            studyStreak: 3,
            totalStudyTimeMinutes: 45,
            weakTopics: ['Binary Search Trees'],
          },
        },
        folders: {
          create: [
            { name: 'Computer Science', color: '#3b82f6' },
            { name: 'Biology', color: '#10b981' },
          ],
        },
      },
    });

    console.log('Seeded demo user:', user.email);
  } else {
    console.log('Demo user already exists');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
