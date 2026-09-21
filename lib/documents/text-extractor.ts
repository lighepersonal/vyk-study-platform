import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export async function extractTextFromFile(buffer: Buffer, mimeType: string, filename: string): Promise<string> {
  const lowerName = filename.toLowerCase();

  // Reject images explicitly per Step 8
  if (mimeType.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lowerName)) {
    throw new Error("Image uploads aren't enabled yet.");
  }

  // 1. Handle PDF Documents
  if (mimeType.includes('pdf') || lowerName.endsWith('.pdf')) {
    try {
      const parse = typeof pdfParse === 'function' ? pdfParse : (pdfParse as any)?.default;
      const cleanBuffer = Buffer.from(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
      const data = await parse(cleanBuffer);
      const text = data?.text ? data.text.trim() : '';
      if (!text || text.length === 0) {
        throw new Error('This PDF contains no extractable text. OCR is required for this file.');
      }
      return text;
    } catch (err: any) {
      if (err.message && err.message.includes('OCR')) {
        throw err;
      }
      console.error('PDF extraction error:', err);
      throw new Error('This PDF contains no extractable text. OCR is required for this file.');
    }
  }

  // 2. Handle Word DOCX Documents
  if (
    mimeType.includes('word') ||
    mimeType.includes('officedocument') ||
    lowerName.endsWith('.docx') ||
    lowerName.endsWith('.doc')
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value ? result.value.trim() : '';
      if (!text || text.length === 0) {
        throw new Error('This Word document contains no text.');
      }
      return text;
    } catch (err: any) {
      console.error('Word extraction error:', err);
      throw new Error('Failed to extract text from Word document.');
    }
  }

  // 3. Handle Plain Text TXT / MD Documents
  if (mimeType.startsWith('text/') || lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const text = buffer.toString('utf-8').trim();
    if (!text || text.length === 0) {
      throw new Error('The text file is empty.');
    }
    return text;
  }

  // Fallback UTF-8 text check
  const text = buffer.toString('utf-8').trim();
  if (!text || text.length === 0) {
    throw new Error('Unsupported or empty file format.');
  }
  return text;
}

export function chunkText(text: string, chunkSize: number = 1000): string[] {
  if (!text || text.trim().length === 0) return [];

  const paragraphs = text.split(/\n\s*\n/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const para of paragraphs) {
    if ((currentChunk + para).length > chunkSize) {
      if (currentChunk.trim().length > 0) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = para;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + para;
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }

  return chunks.length > 0 ? chunks : [text.slice(0, chunkSize)];
}
