import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Find the project root from either backend/src/database (tsx) or
// backend/dist/database (compiled production build). Relative-depth based
// resolution pointed compiled builds outside the project and created a
// separate, empty database.
function findProjectRoot(startDir: string): string {
  let dir = startDir;
  while (true) {
    const migrationPath = path.join(dir, 'database', 'migrations', '001_staff_portal_and_experiments.sql');
    if (fs.existsSync(migrationPath)) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error('Could not locate database/migrations/001_staff_portal_and_experiments.sql');
    }
    dir = parent;
  }
}

const PROJECT_ROOT = findProjectRoot(__dirname);
const DB_DIR = path.join(PROJECT_ROOT, 'database');
const DB_PATH = process.env.SQLITE_DB_PATH || path.join(DB_DIR, 'virtual_lab.sqlite');
const MIGRATION_PATH = path.join(DB_DIR, 'migrations', '001_staff_portal_and_experiments.sql');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(keyHex, 'hex');
  if (derivedBuffer.length !== storedBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, storedBuffer);
}

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  // Run migration idempotently
  const migrationSql = fs.readFileSync(MIGRATION_PATH, 'utf8');
  db.exec(migrationSql);

  seedInitialData(db);
  dbInstance = db;
  return db;
}

function seedInitialData(db: DatabaseSync): void {
  // 1. Seed demonstration accounts only if users table is empty
  const userCountRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCountRow.count === 0) {
    const insertUser = db.prepare(
      'INSERT INTO users (id, username, password_hash, display_name, role) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run(
      'staff-demo-001',
      'lecturer',
      hashPassword('curtin-staff-2026'),
      'ICTE5005 Lecturer (Demo)',
      'staff'
    );
    insertUser.run(
      'student-demo-042',
      'student',
      hashPassword('curtin-student-2026'),
      'ICTE5005 Student (Demo)',
      'student'
    );
  }

  // 2. Seed initial ICTE5005 experiments only if experiments table is empty
  // Preserves existing reference Wokwi URLs from Phase 2 without hardcoding in frontend
  const expCountRow = db.prepare('SELECT COUNT(*) as count FROM experiments').get() as { count: number };
  if (expCountRow.count === 0) {
    const insertExp = db.prepare(`
      INSERT INTO experiments (
        id, title, overview, course_code, provider_id,
        reference_project_url, reference_project_id, reference_embed_url,
        reference_project_title, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertExp.run(
      'exp-01',
      'Digital I/O, PWM and Actuator Interfacing',
      'Learn basic digital inputs and outputs with an Arduino UNO R3, including current-limiting resistors, push-button switches with internal pull-ups, and pulse-width modulation (PWM) for brightness and actuator control.',
      'ICTE5005',
      'wokwi',
      'https://wokwi.com/projects/328451800839488084',
      '328451800839488084',
      'https://wokwi.com/projects/328451800839488084',
      'Arduino Digital I/O & Push Button Array',
      'published',
      'staff-demo-001'
    );

    insertExp.run(
      'exp-02',
      'Ultrasonic Distance Measurement & Obstacle Detection',
      'Interface an HC-SR04 ultrasonic sensor with an Arduino UNO R3 to measure obstacle distance using acoustic time-of-flight. Calculate metric distances and trigger automated obstacle detection alerts.',
      'ICTE5005',
      'wokwi',
      'https://wokwi.com/projects/385987811439126529',
      '385987811439126529',
      'https://wokwi.com/projects/385987811439126529',
      'HC-SR04 Ultrasonic Sensor & Display Telemetry',
      'published',
      'staff-demo-001'
    );
  }
}

export function getUploadsDir(): string {
  const dir = path.join(PROJECT_ROOT, 'backend', 'uploads', 'presentations');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
