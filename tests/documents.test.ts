import { describe, it, expect } from 'vitest';
import { chunkText, extractTextFromFile } from '../lib/documents/text-extractor';
import { extractYoutubeVideoId, fetchYoutubeTranscript } from '../lib/documents/youtube-extractor';

describe('Document Processing Pipeline', () => {
  it('should split long text into structured chunks', () => {
    const paragraph1 = 'A '.repeat(400);
    const paragraph2 = 'B '.repeat(400);
    const fullText = `${paragraph1}\n\n${paragraph2}`;

    const chunks = chunkText(fullText, 500);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0]).toContain('A');
    expect(chunks[1]).toContain('B');
  });

  it('should handle single short paragraph gracefully', () => {
    const shortText = 'Short note content for testing.';
    const chunks = chunkText(shortText, 500);
    expect(chunks.length).toBe(1);
    expect(chunks[0]).toBe(shortText);
  });

  it('should reject image files with specific error message', async () => {
    const fakeImage = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    await expect(
      extractTextFromFile(fakeImage, 'image/png', 'diagram.png')
    ).rejects.toThrow("Image uploads aren't enabled yet.");
  });

  it('should extract text from a valid PDF document', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const fixturePath = path.resolve(process.cwd(), 'tests/fixtures/sample-biology.pdf');
    const pdfBuffer = fs.readFileSync(fixturePath);
    console.log('GLOBALS IN VITEST:', {
      hasWindow: typeof window !== 'undefined',
      hasSelf: typeof self !== 'undefined',
      hasDOMMatrix: typeof (globalThis as any).DOMMatrix !== 'undefined',
      hasProcess: typeof process !== 'undefined',
    });
    const text = await extractTextFromFile(pdfBuffer, 'application/pdf', 'biology.pdf');
    expect(text).toContain('Biology: Cellular Respiration');
  });

  it('should reject empty or scanned PDFs with OCR required error', async () => {
    const emptyPdfBuffer = Buffer.from('%PDF-1.4 empty fake buffer');
    await expect(
      extractTextFromFile(emptyPdfBuffer, 'application/pdf', 'scanned.pdf')
    ).rejects.toThrow('This PDF contains no extractable text. OCR is required for this file.');
  });

  it('should extract YouTube video IDs correctly from various formats', () => {
    expect(extractYoutubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=42')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYoutubeVideoId('https://example.com/not-youtube')).toBeNull();
  });

  it('should reject invalid YouTube videos with exact transcript error', async () => {
    await expect(
      fetchYoutubeTranscript('invalid_id_999999999999')
    ).rejects.toThrow('Transcript unavailable for this video.');
  });
});

