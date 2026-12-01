-- Ready-to-import SQLite Sample Database (Schema + Fictional Seed Records)
-- Import manually with: sqlite3 data/internships.db < db/sample-database.sql

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS internships;

CREATE TABLE internships (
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

CREATE INDEX idx_internships_domain ON internships (domain);
CREATE INDEX idx_internships_work_mode ON internships (work_mode);
CREATE INDEX idx_internships_status ON internships (status);
CREATE INDEX idx_internships_deadline ON internships (deadline);

INSERT INTO internships (
  title, company, domain, work_mode, location, stipend,
  duration_months, deadline, status, featured, skills, summary
) VALUES
  (
    'Backend API Engineering Intern',
    'PulseGrid Systems',
    'Engineering',
    'Remote',
    'Remote (India)',
    28000,
    6,
    '2027-01-05',
    'open',
    1,
    '["Node.js","Express","SQLite","REST APIs"]',
    'Design reliable REST endpoints, schema migrations, and automated integration tests for developer tooling.'
  ),
  (
    'Frontend Engineering Intern',
    'Veloce Cloud',
    'Engineering',
    'Remote',
    'Remote (India)',
    25000,
    3,
    '2026-12-22',
    'open',
    1,
    '["HTML5","CSS3","JavaScript","Accessibility"]',
    'Build responsive web interfaces, reusable UI components, and accessible user flows with clean web standards.'
  ),
  (
    'UI/UX Design Intern',
    'Kinetix Studio',
    'Design',
    'Hybrid',
    'Bengaluru, KA',
    20000,
    4,
    '2026-12-18',
    'open',
    1,
    '["Figma","Design Systems","Prototyping","Usability Testing"]',
    'Craft intuitive mobile-first user journeys, component tokens, and interactive prototypes for SaaS workflows.'
  ),
  (
    'Data & AI Analytics Intern',
    'Northstar Metrics',
    'Data & AI',
    'Remote',
    'Remote (Global)',
    30000,
    6,
    '2026-12-28',
    'open',
    1,
    '["Python","SQL","Pandas","Data Visualization"]',
    'Clean product telemetry datasets, build cohort dashboards, and evaluate lightweight forecasting models.'
  ),
  (
    'Product Management Intern',
    'Edvyro Labs',
    'Product',
    'Hybrid',
    'Hyderabad, TS',
    22000,
    3,
    '2026-12-15',
    'open',
    0,
    '["User Research","PRDs","Wireframing","Analytics"]',
    'Partner with engineering and design to scope learner onboarding improvements and track feature adoption.'
  ),
  (
    'Cybersecurity Operations Intern',
    'Aegis Harbor',
    'Cybersecurity',
    'On-site',
    'Chennai, TN',
    24000,
    4,
    '2026-12-24',
    'open',
    0,
    '["OWASP","Linux","Networking","Security Audits"]',
    'Support vulnerability triage, web app security checklists, and automated dependency scanning across repositories.'
  ),
  (
    'Growth & Content Marketing Intern',
    'BrightPath Media',
    'Marketing',
    'Remote',
    'Remote (India)',
    15000,
    3,
    '2026-12-19',
    'open',
    0,
    '["SEO","Copywriting","Campaign Analytics","Social Media"]',
    'Plan developer-focused product launches, technical blog newsletters, and organic search landing pages.'
  ),
  (
    'Machine Learning Engineering Intern',
    'SynthWave AI',
    'Data & AI',
    'Hybrid',
    'Bengaluru, KA',
    35000,
    6,
    '2027-01-10',
    'open',
    0,
    '["PyTorch","NLP","Evaluation","FastAPI"]',
    'Build evaluation harnesses and lightweight inference endpoints for document extraction models.'
  ),
  (
    'Full-Stack Web Intern',
    'CivicFlow Tech',
    'Engineering',
    'Hybrid',
    'Mumbai, MH',
    23000,
    4,
    '2026-12-27',
    'open',
    0,
    '["JavaScript","Express","SQLite","HTML/CSS"]',
    'Develop public-interest web portals with fast page loads, responsive tables, and clean REST integrations.'
  ),
  (
    'Design Systems & Accessibility Intern',
    'Clarion Digital',
    'Design',
    'Remote',
    'Remote (India)',
    26000,
    4,
    '2026-12-30',
    'open',
    0,
    '["WCAG","CSS Variables","Figma","ARIA"]',
    'Bridge design and frontend by auditing component contrast, keyboard flows, and scalable CSS custom properties.'
  );
