-- SQLite Schema for InternBoard REST API
-- Enforces data integrity at the database layer via NOT NULL and CHECK constraints.

CREATE TABLE IF NOT EXISTS internships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 2 AND 120),
  company TEXT NOT NULL CHECK (length(trim(company)) BETWEEN 2 AND 100),
  domain TEXT NOT NULL CHECK (
    domain IN (
      'Engineering',
      'Design',
      'Data & AI',
      'Product',
      'Marketing',
      'Cybersecurity'
    )
  ),
  work_mode TEXT NOT NULL CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
  location TEXT NOT NULL CHECK (length(trim(location)) BETWEEN 2 AND 120),
  stipend INTEGER NOT NULL CHECK (stipend >= 0),
  duration_months INTEGER NOT NULL CHECK (duration_months BETWEEN 1 AND 24),
  deadline TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  skills TEXT NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL CHECK (length(trim(summary)) BETWEEN 10 AND 1000),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_internships_domain ON internships (domain);
CREATE INDEX IF NOT EXISTS idx_internships_work_mode ON internships (work_mode);
CREATE INDEX IF NOT EXISTS idx_internships_status ON internships (status);
CREATE INDEX IF NOT EXISTS idx_internships_deadline ON internships (deadline);
