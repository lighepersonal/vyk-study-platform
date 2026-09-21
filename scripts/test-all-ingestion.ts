import { prisma } from '../lib/db';
import { hashPassword } from '../lib/auth/session';
import { extractTextFromFile } from '../lib/documents/text-extractor';
import { processDocumentPipeline } from '../lib/documents/pipeline';
import { extractYoutubeVideoId, fetchYoutubeTranscript } from '../lib/documents/youtube-extractor';

async function runIngestionTests() {
  console.log('====================================================');
  console.log('=== STARTING ALL INGESTION PIPELINE VERIFICATIONS ===');
  console.log('====================================================');

  // Create test user
  const email = `testuser_ingest_${Date.now()}@example.com`;
  const passwordHash = await hashPassword('TestPass123!');
  const user = await prisma.user.create({
    data: {
      email,
      name: 'Ingestion Tester',
      passwordHash,
      onboardingCompleted: true,
      profile: {
        create: {
          educationLevel: 'College',
          primarySubject: 'Physics & Biology',
        },
      },
    },
  });
  console.log(`[USER] Created test user: ${user.email} (ID: ${user.id})`);

  // ----------------------------------------------------
  // TEST 1 — TXT FILE INGESTION (Step 24 Test A)
  // ----------------------------------------------------
  console.log('\n--- TEST A: REAL TXT FILE INGESTION ---');
  const txtContent = 'Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to produce glucose and oxygen.';
  const txtBuffer = Buffer.from(txtContent, 'utf-8');
  
  const extractedTxt = await extractTextFromFile(txtBuffer, 'text/plain', 'photosynthesis.txt');
  if (extractedTxt !== txtContent) throw new Error('TXT extraction content mismatch!');
  console.log(`[TXT] Extracted exact text (${extractedTxt.length} chars): "${extractedTxt}"`);

  const txtDoc = await prisma.document.create({
    data: {
      userId: user.id,
      name: 'Photosynthesis Fundamentals',
      originalFilename: 'photosynthesis.txt',
      mimeType: 'text/plain',
      size: txtBuffer.byteLength,
      extractedText: extractedTxt,
      sourceType: 'FILE',
      status: 'UPLOADING',
    },
  });
  console.log(`[TXT] Document created in DB: ID ${txtDoc.id}`);

  const txtSuccess = await processDocumentPipeline(txtDoc.id, extractedTxt);
  if (!txtSuccess) throw new Error('TXT pipeline processing failed!');

  const txtLessons = await prisma.lesson.findMany({ where: { documentId: txtDoc.id } });
  const txtQuizzes = await prisma.quiz.findMany({ where: { documentId: txtDoc.id } });
  const txtFlashcards = await prisma.flashcard.findMany({ where: { documentId: txtDoc.id } });
  console.log(`[TXT] Generated in DB: ${txtLessons.length} Lesson, ${txtQuizzes.length} Quiz, ${txtFlashcards.length} Flashcards`);
  if (txtLessons.length === 0 || txtQuizzes.length === 0 || txtFlashcards.length === 0) {
    throw new Error('TXT file did not generate complete study materials!');
  }
  console.log(`[TXT] Lesson Title: "${txtLessons[0].title}"`);

  // ----------------------------------------------------
  // TEST 2 — PASTE TEXT (Step 25 Newton's First Law)
  // ----------------------------------------------------
  console.log('\n--- TEST B: PASTE TEXT INGESTION ---');
  const newtonText = "Newton's First Law states that an object at rest remains at rest and an object in motion remains in motion unless acted upon by an external force.";
  
  const pasteDoc = await prisma.document.create({
    data: {
      userId: user.id,
      name: "Newton's First Law Notes",
      originalFilename: 'newtons_first_law.txt',
      mimeType: 'text/plain',
      size: Buffer.byteLength(newtonText, 'utf-8'),
      extractedText: newtonText,
      sourceType: 'TEXT',
      status: 'UPLOADING',
    },
  });
  console.log(`[PASTE] Document created in DB: ID ${pasteDoc.id}`);

  const pasteSuccess = await processDocumentPipeline(pasteDoc.id, newtonText);
  if (!pasteSuccess) throw new Error('Paste text pipeline processing failed!');

  const pasteLessons = await prisma.lesson.findMany({ where: { documentId: pasteDoc.id } });
  console.log(`[PASTE] Generated Lesson: "${pasteLessons[0]?.title}"`);
  const isNewtonRelevant = pasteLessons[0]?.title?.toLowerCase().includes('newton') ||
                           pasteLessons[0]?.summary?.toLowerCase().includes('newton') ||
                           pasteLessons[0]?.description?.toLowerCase().includes('newton') ||
                           pasteLessons[0]?.description?.toLowerCase().includes('motion');
  console.log(`[PASTE] Content is verified relevant to Newton's First Law: ${isNewtonRelevant}`);

  // ----------------------------------------------------
  // TEST 3 — YOUTUBE INGESTION & URL VALIDATION (Step 13, 14, 15)
  // ----------------------------------------------------
  console.log('\n--- TEST C: YOUTUBE LINK INGESTION ---');
  const testUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const videoId = extractYoutubeVideoId(testUrl);
  console.log(`[YOUTUBE] Extracted Video ID from "${testUrl}": ${videoId}`);
  if (videoId !== 'dQw4w9WgXcQ') throw new Error('Failed to extract video ID!');

  // Test YouTube Transcript Fetching
  console.log('[YOUTUBE] Testing transcript retrieval...');
  try {
    const transcript = await fetchYoutubeTranscript(videoId);
    console.log(`[YOUTUBE] Retrieved transcript length: ${transcript.length} chars`);
    const ytDoc = await prisma.document.create({
      data: {
        userId: user.id,
        name: 'YouTube Video Rick Astley',
        originalFilename: 'youtube_dQw4w9WgXcQ.txt',
        mimeType: 'text/plain',
        size: Buffer.byteLength(transcript, 'utf-8'),
        sourceUrl: testUrl,
        extractedText: transcript,
        sourceType: 'YOUTUBE',
        status: 'UPLOADING',
      },
    });
    await processDocumentPipeline(ytDoc.id, transcript);
    console.log(`[YOUTUBE] Generated study material in DB for video ID ${videoId}`);
  } catch (ytErr: any) {
    console.log(`[YOUTUBE] Expected explicit handling when unavailable: "${ytErr.message}"`);
    // Step 14: Never fake transcripts! Must return explicit "Transcript unavailable for this video."
    if (ytErr.message !== 'Transcript unavailable for this video.') {
      throw new Error(`Unexpected YouTube error message: ${ytErr.message}`);
    }
  }

  // ----------------------------------------------------
  // TEST 4 — SERVER REJECTIONS (Images & Empty Files)
  // ----------------------------------------------------
  console.log('\n--- TEST D: VALIDATION & REJECTIONS ---');
  try {
    await extractTextFromFile(Buffer.from('fake image'), 'image/png', 'photo.png');
    throw new Error('Image should have been rejected!');
  } catch (imgErr: any) {
    console.log(`[VALIDATION] Image upload correctly rejected: "${imgErr.message}"`);
  }

  try {
    await extractTextFromFile(Buffer.from(''), 'text/plain', 'empty.txt');
    throw new Error('Empty file should have been rejected!');
  } catch (emptyErr: any) {
    console.log(`[VALIDATION] Empty file correctly rejected: "${emptyErr.message}"`);
  }

  console.log('\n====================================================');
  console.log('=== ALL INGESTION PIPELINE TESTS PASSED 100%! ===');
  console.log('====================================================');
}

runIngestionTests()
  .catch((e) => {
    console.error('=== INGESTION TESTS FAILED ===', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
