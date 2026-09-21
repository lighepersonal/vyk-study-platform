import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Isolated private storage directory outside public web root
const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

export async function ensureUploadDir() {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  } catch (err) {
    // Directory exists
  }
}

export async function saveFile(
  buffer: Buffer,
  originalFilename: string
): Promise<{ filename: string; storageUrl: string; size: number }> {
  await ensureUploadDir();

  // Sanitize extension and enforce safe random UUID name
  const rawExt = path.extname(originalFilename).toLowerCase();
  const allowedExtensions = ['.pdf', '.docx', '.doc', '.txt', '.md', '.png', '.jpg', '.jpeg'];
  const ext = allowedExtensions.includes(rawExt) ? rawExt : '.bin';

  const randomName = `${crypto.randomUUID()}${ext}`;
  const filePath = path.join(UPLOAD_DIR, randomName);

  await fs.writeFile(filePath, buffer);

  return {
    filename: randomName,
    storageUrl: `/storage/uploads/${randomName}`,
    size: buffer.length,
  };
}

export async function readPrivateFile(storagePathOrUrl: string): Promise<Buffer | null> {
  const filename = path.basename(storagePathOrUrl);

  // Path traversal protection: ensure resolved path is strictly within UPLOAD_DIR
  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(UPLOAD_DIR)) {
    console.error(`[SECURITY ALERT] Path traversal attempt detected: ${storagePathOrUrl}`);
    return null;
  }

  try {
    return await fs.readFile(resolvedPath);
  } catch (err) {
    // Fallback: check legacy public/uploads location if migrating
    const legacyPath = path.join(process.cwd(), 'public', 'uploads', filename);
    try {
      return await fs.readFile(legacyPath);
    } catch {
      return null;
    }
  }
}

export async function deleteFile(storageUrl: string): Promise<void> {
  if (!storageUrl) return;
  const filename = path.basename(storageUrl);

  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (resolvedPath.startsWith(UPLOAD_DIR)) {
    try {
      await fs.unlink(resolvedPath);
    } catch (err) {
      // Already deleted or not found
    }
  }

  // Also clean up legacy path if existed
  const legacyPath = path.join(process.cwd(), 'public', 'uploads', filename);
  try {
    await fs.unlink(legacyPath);
  } catch {
    // Already removed
  }
}
