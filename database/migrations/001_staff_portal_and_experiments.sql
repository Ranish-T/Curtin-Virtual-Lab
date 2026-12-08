-- Migration 001: Dynamic Staff-Managed Experiments, PowerPoint Materials, RBAC, and Student Practice Projects
-- Curtin Interactive Virtual Laboratory (ICTE5005)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'staff')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS auth_sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'staff')),
    expires_at INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS experiments (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    overview TEXT NOT NULL,
    course_code TEXT NOT NULL DEFAULT 'ICTE5005',
    provider_id TEXT NOT NULL DEFAULT 'wokwi',
    reference_project_url TEXT NOT NULL,
    reference_project_id TEXT NOT NULL,
    reference_embed_url TEXT NOT NULL,
    reference_project_title TEXT,
    presentation_original_name TEXT,
    presentation_stored_name TEXT,
    presentation_mime_type TEXT,
    presentation_size_bytes INTEGER,
    presentation_slides_json TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    created_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_projects (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    provider_id TEXT NOT NULL,
    project_url TEXT NOT NULL,
    project_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, experiment_id),
    FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lti_launch_records (
    session_id TEXT PRIMARY KEY,
    opaque_user_id TEXT NOT NULL,
    context_id TEXT NOT NULL,
    course_label TEXT NOT NULL,
    resource_link_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    launch_time DATETIME DEFAULT CURRENT_TIMESTAMP
);
