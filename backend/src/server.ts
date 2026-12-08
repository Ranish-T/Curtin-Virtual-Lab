import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDatabase, getUploadsDir } from './database/db.js';
import {
  attachSessionUser,
  AuthenticatedRequest,
  handleCurrentUser,
  handleLogin,
  handleLogout,
  requireStaff,
} from './auth/auth-middleware.js';
import { validateSimulationProjectUrl } from './api/provider-validator.js';
import {
  extractPptxSlides,
  ParsedSlidePreview,
  presentationUpload,
  safeDeleteStoredPresentation,
  validatePresentationMagicBytes,
} from './api/presentation-service.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Initialize SQLite database & seed defaults if empty
getDatabase();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(attachSessionUser);

interface ExperimentRow {
  id: string;
  title: string;
  overview: string;
  course_code: string;
  provider_id: string;
  reference_project_url: string;
  reference_project_id: string;
  reference_embed_url: string;
  reference_project_title: string | null;
  presentation_original_name: string | null;
  presentation_stored_name: string | null;
  presentation_mime_type: string | null;
  presentation_size_bytes: number | null;
  presentation_slides_json: string | null;
  status: 'draft' | 'published';
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

function serializeExperiment(row: ExperimentRow) {
  let slides: ParsedSlidePreview[] = [];
  if (row.presentation_slides_json) {
    try {
      slides = JSON.parse(row.presentation_slides_json);
    } catch {
      slides = [];
    }
  }

  return {
    id: row.id,
    title: row.title,
    overview: row.overview,
    courseCode: row.course_code,
    status: row.status,
    referenceProject: {
      providerId: row.provider_id,
      publicUrl: row.reference_project_url,
      projectId: row.reference_project_id,
      embedUrl: row.reference_embed_url,
      title: row.reference_project_title || row.title,
    },
    learningMaterial: row.presentation_stored_name
      ? {
          fileName: row.presentation_original_name || 'presentation.pptx',
          mimeType: row.presentation_mime_type || 'application/octet-stream',
          sizeBytes: row.presentation_size_bytes || 0,
          downloadUrl: `/api/experiments/${encodeURIComponent(row.id)}/presentation`,
          previewSupported: (row.presentation_original_name || '').toLowerCase().endsWith('.pptx'),
          slides,
        }
      : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function paramStr(val: string | string[] | undefined): string {
  return Array.isArray(val) ? val[0] || '' : val || '';
}

function resolveStudentIdentifier(req: AuthenticatedRequest): string {
  if (req.user) return req.user.id;
  const headerId = req.headers['x-demo-student-id'];
  if (typeof headerId === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(headerId)) {
    return headerId;
  }
  return 'student-demo-042';
}

// ============================================================================
// HEALTH & AUTHENTICATION ENDPOINTS
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    institution: 'Curtin Singapore',
    unit: 'ICTE5005 – Industrial Automation and Robotics',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/auth/login', handleLogin);
app.post('/api/auth/logout', handleLogout);
app.get('/api/auth/me', handleCurrentUser);

// ============================================================================
// STUDENT / PUBLIC PUBLISHED EXPERIMENT ENDPOINTS
// ============================================================================

app.get('/api/experiments', (_req, res) => {
  const db = getDatabase();
  const rows = db
    .prepare("SELECT * FROM experiments WHERE status = 'published' ORDER BY created_at ASC")
    .all() as unknown as ExperimentRow[];

  res.json(rows.map(serializeExperiment));
});

app.get('/api/experiments/:id', (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as
    | ExperimentRow
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }

  if (row.status !== 'published' && req.user?.role !== 'staff') {
    res.status(404).json({ error: 'Experiment is not published.' });
    return;
  }

  res.json(serializeExperiment(row));
});

app.get('/api/experiments/:id/presentation', (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as
    | ExperimentRow
    | undefined;

  if (!row || !row.presentation_stored_name) {
    res.status(404).json({ error: 'Presentation file not found for this experiment.' });
    return;
  }

  if (row.status !== 'published' && req.user?.role !== 'staff') {
    res.status(403).json({ error: 'Access denied to unpublished learning material.' });
    return;
  }

  const safeStored = path.basename(row.presentation_stored_name);
  const fullPath = path.join(getUploadsDir(), safeStored);
  if (!fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'Presentation file missing from storage.' });
    return;
  }

  const downloadName = (row.presentation_original_name || 'experiment-material.pptx').replace(/["\r\n]/g, '_');
  res.setHeader('Content-Type', row.presentation_mime_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(fullPath);
});

// ============================================================================
// STUDENT PRACTICE PROJECT ENDPOINTS (Independent of Lecturer Master)
// ============================================================================

app.get('/api/student/projects', (req: AuthenticatedRequest, res) => {
  const studentId = resolveStudentIdentifier(req);
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM student_projects WHERE student_id = ?')
    .all(studentId) as unknown as Array<{
    id: string;
    student_id: string;
    experiment_id: string;
    provider_id: string;
    project_url: string;
    project_id: string | null;
    created_at: string;
    updated_at: string;
  }>;

  res.json(
    rows.map((r) => ({
      studentId: r.student_id,
      experimentId: r.experiment_id,
      providerId: r.provider_id,
      projectUrl: r.project_url,
      projectId: r.project_id || undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }))
  );
});

app.put('/api/student/projects/:experimentId', (req: AuthenticatedRequest, res) => {
  const experimentId = paramStr(req.params.experimentId);
  const { projectUrl } = req.body || {};
  const studentId = resolveStudentIdentifier(req);
  const db = getDatabase();

  const exp = db
    .prepare("SELECT id, provider_id, status FROM experiments WHERE id = ?")
    .get(experimentId) as { id: string; provider_id: string; status: string } | undefined;

  if (!exp || (exp.status !== 'published' && req.user?.role !== 'staff')) {
    res.status(404).json({ error: 'Target published experiment not found.' });
    return;
  }

  const validation = validateSimulationProjectUrl(exp.provider_id, projectUrl);
  if (!validation.isValid || !validation.normalizedPublicUrl) {
    res.status(400).json({ error: validation.error || 'Invalid simulation project URL.' });
    return;
  }

  const existing = db
    .prepare('SELECT id, created_at FROM student_projects WHERE student_id = ? AND experiment_id = ?')
    .get(studentId, experimentId) as { id: string; created_at: string } | undefined;

  const now = new Date().toISOString();
  if (existing) {
    db.prepare(
      'UPDATE student_projects SET project_url = ?, project_id = ?, updated_at = ? WHERE id = ?'
    ).run(validation.normalizedPublicUrl, validation.projectId || null, now, existing.id);
  } else {
    db.prepare(
      `INSERT INTO student_projects (id, student_id, experiment_id, provider_id, project_url, project_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `sp-${crypto.randomBytes(6).toString('hex')}`,
      studentId,
      experimentId,
      exp.provider_id,
      validation.normalizedPublicUrl,
      validation.projectId || null,
      now,
      now
    );
  }

  res.json({
    studentId,
    experimentId,
    providerId: exp.provider_id,
    projectUrl: validation.normalizedPublicUrl,
    projectId: validation.projectId,
    createdAt: existing?.created_at || now,
    updatedAt: now,
  });
});

app.delete('/api/student/projects/:experimentId', (req: AuthenticatedRequest, res) => {
  const experimentId = paramStr(req.params.experimentId);
  const studentId = resolveStudentIdentifier(req);
  const db = getDatabase();
  db.prepare('DELETE FROM student_projects WHERE student_id = ? AND experiment_id = ?').run(
    studentId,
    experimentId
  );
  res.json({ deleted: true });
});

// ============================================================================
// PROTECTED STAFF EXPERIMENT MANAGEMENT ENDPOINTS (RBAC: staff role only)
// ============================================================================

app.get('/api/staff/experiments', requireStaff, (req: AuthenticatedRequest, res) => {
  const db = getDatabase();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  let rows: ExperimentRow[];
  if (q) {
    rows = db
      .prepare('SELECT * FROM experiments WHERE title LIKE ? ORDER BY updated_at DESC, created_at DESC')
      .all(`%${q}%`) as unknown as ExperimentRow[];
  } else {
    rows = db
      .prepare('SELECT * FROM experiments ORDER BY updated_at DESC, created_at DESC')
      .all() as unknown as ExperimentRow[];
  }

  res.json(rows.map(serializeExperiment));
});

function handlePresentationFileProcessing(file: Express.Multer.File | undefined): {
  valid: boolean;
  error?: string;
  originalName?: string;
  storedName?: string;
  mimeType?: string;
  sizeBytes?: number;
  slidesJson?: string | null;
} {
  if (!file) return { valid: true };

  const ext = path.extname(file.originalname).toLowerCase();
  if (!validatePresentationMagicBytes(file.path, ext)) {
    safeDeleteStoredPresentation(file.filename);
    return {
      valid: false,
      error: 'Uploaded file failed PowerPoint signature verification. Upload a genuine .ppt or .pptx file.',
    };
  }

  let slidesJson: string | null = null;
  if (ext === '.pptx') {
    const slides = extractPptxSlides(file.path);
    slidesJson = JSON.stringify(slides);
  }

  return {
    valid: true,
    originalName: file.originalname,
    storedName: file.filename,
    mimeType:
      ext === '.pptx'
        ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        : 'application/vnd.ms-powerpoint',
    sizeBytes: file.size,
    slidesJson,
  };
}

app.post(
  '/api/staff/experiments',
  requireStaff,
  presentationUpload.single('presentation'),
  (req: AuthenticatedRequest, res) => {
    const { title, overview, providerId = 'wokwi', referenceProjectUrl, status = 'published' } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: 'Experiment Title is required.' });
      return;
    }

    if (!overview || typeof overview !== 'string' || !overview.trim()) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: 'Experiment Overview is required.' });
      return;
    }

    const urlValidation = validateSimulationProjectUrl(String(providerId), String(referenceProjectUrl || ''));
    if (!urlValidation.isValid || !urlValidation.normalizedPublicUrl || !urlValidation.projectId) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: urlValidation.error || 'Invalid lecturer simulation project URL.' });
      return;
    }

    const fileResult = handlePresentationFileProcessing(req.file);
    if (!fileResult.valid) {
      res.status(400).json({ error: fileResult.error });
      return;
    }

    const normalizedStatus = status === 'draft' ? 'draft' : 'published';
    const newId = `exp-${crypto.randomBytes(4).toString('hex')}`;
    const now = new Date().toISOString();

    const db = getDatabase();
    db.prepare(`
      INSERT INTO experiments (
        id, title, overview, course_code, provider_id,
        reference_project_url, reference_project_id, reference_embed_url,
        reference_project_title,
        presentation_original_name, presentation_stored_name, presentation_mime_type,
        presentation_size_bytes, presentation_slides_json,
        status, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, 'ICTE5005', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newId,
      title.trim(),
      overview.trim(),
      urlValidation.providerId,
      urlValidation.normalizedPublicUrl,
      urlValidation.projectId,
      urlValidation.embedUrl || urlValidation.normalizedPublicUrl,
      title.trim(),
      fileResult.originalName || null,
      fileResult.storedName || null,
      fileResult.mimeType || null,
      fileResult.sizeBytes || null,
      fileResult.slidesJson || null,
      normalizedStatus,
      req.user?.id || null,
      now,
      now
    );

    const created = db.prepare('SELECT * FROM experiments WHERE id = ?').get(newId) as unknown as ExperimentRow;
    res.status(201).json(serializeExperiment(created));
  }
);

app.put(
  '/api/staff/experiments/:id',
  requireStaff,
  presentationUpload.single('presentation'),
  (req: AuthenticatedRequest, res) => {
    const id = paramStr(req.params.id);
    const db = getDatabase();
    const existing = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as
      | ExperimentRow
      | undefined;

    if (!existing) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(404).json({ error: 'Experiment not found.' });
      return;
    }

    const {
      title,
      overview,
      providerId = existing.provider_id,
      referenceProjectUrl,
      status = existing.status,
      removePresentation,
    } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: 'Experiment Title is required.' });
      return;
    }

    if (!overview || typeof overview !== 'string' || !overview.trim()) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: 'Experiment Overview is required.' });
      return;
    }

    const urlValidation = validateSimulationProjectUrl(
      String(providerId),
      String(referenceProjectUrl || existing.reference_project_url)
    );
    if (!urlValidation.isValid || !urlValidation.normalizedPublicUrl || !urlValidation.projectId) {
      safeDeleteStoredPresentation(req.file?.filename);
      res.status(400).json({ error: urlValidation.error || 'Invalid lecturer simulation project URL.' });
      return;
    }

    let originalName = existing.presentation_original_name;
    let storedName = existing.presentation_stored_name;
    let mimeType = existing.presentation_mime_type;
    let sizeBytes = existing.presentation_size_bytes;
    let slidesJson = existing.presentation_slides_json;

    if (req.file) {
      const fileResult = handlePresentationFileProcessing(req.file);
      if (!fileResult.valid) {
        res.status(400).json({ error: fileResult.error });
        return;
      }
      // Clean up old file safely after new one is verified
      safeDeleteStoredPresentation(existing.presentation_stored_name);
      originalName = fileResult.originalName || null;
      storedName = fileResult.storedName || null;
      mimeType = fileResult.mimeType || null;
      sizeBytes = fileResult.sizeBytes || null;
      slidesJson = fileResult.slidesJson || null;
    } else if (removePresentation === 'true' || removePresentation === true) {
      safeDeleteStoredPresentation(existing.presentation_stored_name);
      originalName = null;
      storedName = null;
      mimeType = null;
      sizeBytes = null;
      slidesJson = null;
    }

    const normalizedStatus = status === 'draft' ? 'draft' : 'published';
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE experiments SET
        title = ?,
        overview = ?,
        provider_id = ?,
        reference_project_url = ?,
        reference_project_id = ?,
        reference_embed_url = ?,
        reference_project_title = ?,
        presentation_original_name = ?,
        presentation_stored_name = ?,
        presentation_mime_type = ?,
        presentation_size_bytes = ?,
        presentation_slides_json = ?,
        status = ?,
        updated_at = ?
      WHERE id = ?
    `).run(
      title.trim(),
      overview.trim(),
      urlValidation.providerId,
      urlValidation.normalizedPublicUrl,
      urlValidation.projectId,
      urlValidation.embedUrl || urlValidation.normalizedPublicUrl,
      title.trim(),
      originalName,
      storedName,
      mimeType,
      sizeBytes,
      slidesJson,
      normalizedStatus,
      now,
      existing.id
    );

    const updated = db.prepare('SELECT * FROM experiments WHERE id = ?').get(existing.id) as unknown as ExperimentRow;
    res.json(serializeExperiment(updated));
  }
);

app.patch('/api/staff/experiments/:id/status', requireStaff, (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const { status } = req.body || {};
  if (status !== 'draft' && status !== 'published') {
    res.status(400).json({ error: "Status must be 'draft' or 'published'." });
    return;
  }

  const db = getDatabase();
  const existing = db.prepare('SELECT id FROM experiments WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE experiments SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
  const updated = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as unknown as ExperimentRow;
  res.json(serializeExperiment(updated));
});

app.delete('/api/staff/experiments/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const db = getDatabase();
  const existing = db.prepare('SELECT id, presentation_stored_name FROM experiments WHERE id = ?').get(
    id
  ) as { id: string; presentation_stored_name: string | null } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }

  // Delete experiment inside DB (student_projects cascaded by foreign key)
  db.prepare('DELETE FROM experiments WHERE id = ?').run(existing.id);

  // Clean up associated presentation file safely
  safeDeleteStoredPresentation(existing.presentation_stored_name);

  res.json({ deleted: true, id: existing.id });
});

// Global error handler (including Multer upload size/type errors)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'File too large. Maximum allowed PowerPoint size is 25 MB.' });
    return;
  }
  res.status(400).json({ error: err?.message || 'Bad request.' });
});

app.listen(PORT, () => {
  console.log(`Curtin Virtual Lab API server running on port ${PORT}`);
});
