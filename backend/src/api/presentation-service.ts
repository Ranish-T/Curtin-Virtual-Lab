import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { getUploadsDir } from '../database/db.js';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_EXTENSIONS = new Set(['.pdf']);
const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/octet-stream', // some browsers send generic mime on linux
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, getUploadsDir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

export const presentationUpload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Only PDF learning materials are accepted.'));
      return;
    }
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      cb(new Error(`Unsupported MIME type '${file.mimetype}'. Upload a valid PDF file.`));
      return;
    }
    cb(null, true);
  },
});

export function validatePresentationMagicBytes(filePath: string, ext: string): boolean {
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(4);
    const bytesRead = fs.readSync(fd, header, 0, 4, 0);
    if (bytesRead < 4) return false;

    return ext === '.pdf' && header.toString('ascii', 0, 4) === '%PDF';
  } finally {
    fs.closeSync(fd);
  }
}

function renderedSlidesDir(storedFilename: string): string {
  return path.join(getUploadsDir(), `${path.basename(storedFilename)}.slides`);
}

export function safeDeleteStoredPresentation(storedFilename: string | null | undefined): void {
  if (!storedFilename) return;
  const safeBase = path.basename(storedFilename);
  const fullPath = path.join(getUploadsDir(), safeBase);
  fs.rmSync(renderedSlidesDir(safeBase), { recursive: true, force: true });
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup error if already removed
    }
  }
}
