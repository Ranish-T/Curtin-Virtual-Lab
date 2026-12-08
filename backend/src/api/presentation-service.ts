import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import AdmZip from 'adm-zip';
import multer from 'multer';
import { getUploadsDir } from '../database/db.js';

export interface ParsedSlidePreview {
  slideNumber: number;
  title: string;
  lines: string[];
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_EXTENSIONS = new Set(['.ppt', '.pptx']);
const ALLOWED_MIMES = new Set([
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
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
      cb(new Error('Only .ppt and .pptx PowerPoint files are allowed.'));
      return;
    }
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      cb(new Error(`Unsupported MIME type '${file.mimetype}'. Upload a valid .ppt or .pptx file.`));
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

    if (ext === '.pptx') {
      // ZIP header: PK\x03\x04
      return header[0] === 0x50 && header[1] === 0x4b && header[2] === 0x03 && header[3] === 0x04;
    }
    if (ext === '.ppt') {
      // OLE2 Compound File header: D0 CF 11 E0
      return header[0] === 0xd0 && header[1] === 0xcf && header[2] === 0x11 && header[3] === 0xe0;
    }
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export function extractPptxSlides(filePath: string): ParsedSlidePreview[] {
  try {
    const zip = new AdmZip(filePath);
    const slideEntries = zip
      .getEntries()
      .filter((entry) => /^ppt\/slides\/slide\d+\.xml$/i.test(entry.entryName))
      .sort((a, b) => {
        const numA = parseInt(a.entryName.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        const numB = parseInt(b.entryName.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        return numA - numB;
      });

    const slides: ParsedSlidePreview[] = [];
    for (const entry of slideEntries) {
      const slideNumber = parseInt(entry.entryName.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      const xml = entry.getData().toString('utf8');

      // Extract paragraphs <a:p>...</a:p> containing <a:t>text</a:t>
      const paragraphMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
      const lines: string[] = [];

      for (const pXml of paragraphMatches) {
        const textMatches = pXml.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g) || [];
        const line = textMatches
          .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, '')))
          .join('')
          .trim();
        if (line) {
          lines.push(line);
        }
      }

      const title = lines[0] || `Slide ${slideNumber}`;
      const bodyLines = lines.slice(1);
      slides.push({
        slideNumber,
        title,
        lines: bodyLines,
      });
    }

    return slides;
  } catch {
    return [];
  }
}

export function safeDeleteStoredPresentation(storedFilename: string | null | undefined): void {
  if (!storedFilename) return;
  const safeBase = path.basename(storedFilename);
  const fullPath = path.join(getUploadsDir(), safeBase);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup error if already removed
    }
  }
}
