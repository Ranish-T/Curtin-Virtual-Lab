-- Curtin Interactive Virtual Laboratory Database Schema
-- Prototype SQLite Schema for Student Progress, Circuit Persistence, and LTI Integration

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, -- Opaque pseudonymous user ID (from Canvas LTI 'sub' or demo fixture)
    role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'admin')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
    code TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    semester TEXT NOT NULL,
    institution TEXT NOT NULL DEFAULT 'Curtin Singapore',
    description TEXT
);

CREATE TABLE IF NOT EXISTS experiments (
    id TEXT PRIMARY KEY,
    course_code TEXT NOT NULL,
    number INTEGER NOT NULL,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    estimated_minutes INTEGER NOT NULL,
    learning_objectives TEXT NOT NULL, -- JSON array
    theory_content TEXT NOT NULL,
    FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS circuit_projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    name TEXT NOT NULL,
    layout_data TEXT NOT NULL, -- JSON placed components and wiring netlist
    source_code TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_progress (
    user_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed')),
    completed_steps TEXT, -- JSON array of step IDs
    score INTEGER DEFAULT 0,
    reflection TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, experiment_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
);

-- LTI 1.3 Launch Context Records (Privacy-preserving, opaque identifiers)
CREATE TABLE IF NOT EXISTS lti_launch_records (
    session_id TEXT PRIMARY KEY,
    opaque_user_id TEXT NOT NULL,
    context_id TEXT NOT NULL,
    course_label TEXT NOT NULL,
    resource_link_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    is_graded BOOLEAN DEFAULT FALSE,
    line_item_url TEXT,
    launch_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Assessment Grade Records & LTI AGS Sync Audit Log
CREATE TABLE IF NOT EXISTS grade_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    experiment_id TEXT NOT NULL,
    score_given REAL NOT NULL,
    score_maximum REAL NOT NULL,
    is_graded_assignment BOOLEAN DEFAULT FALSE,
    ags_status TEXT NOT NULL CHECK (ags_status IN ('not_configured', 'pending', 'submitted', 'failed')),
    ags_response_code INTEGER,
    idempotency_key TEXT UNIQUE,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE
);
