// Fallback seed data used ONLY when index.html is opened directly over file://
// where browser CORS policy blocks fetch("./data/internships.json").
// Over http:// or https:// (including GitHub Pages), app.js fetches data/internships.json directly.
window.__INTERNSHIP_FALLBACK__ = [
  {
    "id": "int-001",
    "title": "Frontend Engineering Intern",
    "company": "Veloce Cloud",
    "domain": "Engineering",
    "workMode": "Remote",
    "location": "Remote (India)",
    "stipend": 25000,
    "stipendDisplay": "₹25,000 / mo",
    "duration": "3 months",
    "durationMonths": 3,
    "deadline": "2026-12-22",
    "featured": true,
    "skills": ["HTML5", "CSS3", "JavaScript", "Accessibility"],
    "summary": "Build responsive web interfaces, reusable UI components, and accessible user flows with clean vanilla web standards.",
    "responsibilities": [
      "Convert product wireframes into semantic HTML and responsive CSS Grid layouts.",
      "Audit and improve keyboard navigation, focus states, and ARIA live announcements.",
      "Build interactive client-side filtering and state persistence features."
    ],
    "requirements": [
      "Solid grasp of semantic HTML5, Flexbox/Grid, and ES6+ JavaScript.",
      "Familiarity with WCAG 2.1 AA contrast and accessible form labeling.",
      "At least 1 responsive web project on GitHub."
    ]
  },
  {
    "id": "int-002",
    "title": "UI/UX Design Intern",
    "company": "Kinetix Studio",
    "domain": "Design",
    "workMode": "Hybrid",
    "location": "Bengaluru, KA",
    "stipend": 20000,
    "stipendDisplay": "₹20,000 / mo",
    "duration": "4 months",
    "durationMonths": 4,
    "deadline": "2026-12-18",
    "featured": true,
    "skills": ["Figma", "Design Systems", "Prototyping", "Usability Testing"],
    "summary": "Craft intuitive mobile-first user journeys, component tokens, and interactive prototypes for SaaS workflows.",
    "responsibilities": [
      "Design responsive mobile, tablet, and desktop layouts in Figma.",
      "Conduct quick usability walkthroughs and iterate based on user feedback.",
      "Document spacing, typography, and accessible color contrast tokens."
    ],
    "requirements": [
      "Portfolio showcasing 2+ web or mobile UI case studies.",
      "Understanding of responsive breakpoints and visual hierarchy.",
      "Strong attention to typography and micro-interactions."
    ]
  },
  {
    "id": "int-003",
    "title": "Data & AI Analytics Intern",
    "company": "Northstar Metrics",
    "domain": "Data & AI",
    "workMode": "Remote",
    "location": "Remote (Global)",
    "stipend": 30000,
    "stipendDisplay": "₹30,000 / mo",
    "duration": "6 months",
    "durationMonths": 6,
    "deadline": "2026-12-28",
    "featured": true,
    "skills": ["Python", "SQL", "Pandas", "Data Visualization"],
    "summary": "Clean product telemetry datasets, build cohort dashboards, and evaluate lightweight forecasting models.",
    "responsibilities": [
      "Write reproducible SQL and Python pipelines for weekly product metrics.",
      "Identify retention anomalies and summarize insights for product leads.",
      "Assist in evaluating prompt and classification accuracy benchmarks."
    ],
    "requirements": [
      "Hands-on experience with Python (Pandas/NumPy) and SQL joins/aggregations.",
      "Comfort interpreting distributions, funnels, and A/B test metrics.",
      "Clear written communication for summarizing analytical findings."
    ]
  },
  {
    "id": "int-004",
    "title": "Product Management Intern",
    "company": "Edvyro Labs",
    "domain": "Product",
    "workMode": "Hybrid",
    "location": "Hyderabad, TS",
    "stipend": 22000,
    "stipendDisplay": "₹22,000 / mo",
    "duration": "3 months",
    "durationMonths": 3,
    "deadline": "2026-12-15",
    "featured": false,
    "skills": ["User Research", "PRDs", "Wireframing", "Analytics"],
    "summary": "Partner with engineering and design to scope learner onboarding improvements and track feature adoption.",
    "responsibilities": [
      "Synthesize student support tickets and user interviews into actionable insights.",
      "Draft concise problem statements, user stories, and acceptance criteria.",
      "Coordinate sprint QA checks and release notes."
    ],
    "requirements": [
      "Structured problem-solving mindset and strong written clarity.",
      "Basic familiarity with user flows and web analytics concepts.",
      "Curiosity about EdTech and developer learning experiences."
    ]
  },
  {
    "id": "int-005",
    "title": "Backend API Engineering Intern",
    "company": "PulseGrid Systems",
    "domain": "Engineering",
    "workMode": "On-site",
    "location": "Pune, MH",
    "stipend": 28000,
    "stipendDisplay": "₹28,000 / mo",
    "duration": "6 months",
    "durationMonths": 6,
    "deadline": "2027-01-05",
    "featured": false,
    "skills": ["Node.js", "REST APIs", "PostgreSQL", "Git"],
    "summary": "Design reliable REST endpoints, schema migrations, and automated integration tests for developer tooling.",
    "responsibilities": [
      "Implement paginated JSON endpoints with strict input validation.",
      "Write unit and integration tests covering edge and error states.",
      "Optimize slow PostgreSQL queries using indexing and query plans."
    ],
    "requirements": [
      "Working knowledge of Node.js, Python, or Go backend services.",
      "Understanding of HTTP status codes, JSON contracts, and Git workflows.",
      "Comfort debugging API errors via logs and curl/Postman."
    ]
  },
  {
    "id": "int-006",
    "title": "Cybersecurity Operations Intern",
    "company": "Aegis Harbor",
    "domain": "Cybersecurity",
    "workMode": "On-site",
    "location": "Chennai, TN",
    "stipend": 24000,
    "stipendDisplay": "₹24,000 / mo",
    "duration": "4 months",
    "durationMonths": 4,
    "deadline": "2026-12-24",
    "featured": false,
    "skills": ["OWASP", "Linux", "Networking", "Security Audits"],
    "summary": "Support vulnerability triage, web app security checklists, and automated dependency scanning across repositories.",
    "responsibilities": [
      "Review pull requests for common OWASP Top 10 web vulnerabilities.",
      "Triage alerts from static analysis and dependency scanners.",
      "Document remediation guides for engineering teams."
    ],
    "requirements": [
      "Foundational knowledge of HTTP, TLS, authentication, and Linux CLI.",
      "Familiarity with XSS, CSRF, and injection prevention principles.",
      "Detail-oriented approach to documenting security findings."
    ]
  },
  {
    "id": "int-007",
    "title": "Growth & Content Marketing Intern",
    "company": "BrightPath Media",
    "domain": "Marketing",
    "workMode": "Remote",
    "location": "Remote (India)",
    "stipend": 15000,
    "stipendDisplay": "₹15,000 / mo",
    "duration": "3 months",
    "durationMonths": 3,
    "deadline": "2026-12-19",
    "featured": false,
    "skills": ["SEO", "Copywriting", "Campaign Analytics", "Social Media"],
    "summary": "Plan developer-focused product launches, technical blog newsletters, and organic search landing pages.",
    "responsibilities": [
      "Draft engaging product updates, case studies, and newsletter editions.",
      "Research high-intent keywords and optimize landing page copy.",
      "Track campaign CTR and conversion metrics weekly."
    ],
    "requirements": [
      "Strong English writing samples (blogs, newsletters, or social threads).",
      "Basic understanding of SEO fundamentals and audience personas.",
      "Ability to collaborate asynchronously on editorial calendars."
    ]
  },
  {
    "id": "int-008",
    "title": "Design Systems & Accessibility Intern",
    "company": "Clarion Digital",
    "domain": "Design",
    "workMode": "Remote",
    "location": "Remote (India)",
    "stipend": 26000,
    "stipendDisplay": "₹26,000 / mo",
    "duration": "4 months",
    "durationMonths": 4,
    "deadline": "2026-12-30",
    "featured": true,
    "skills": ["WCAG", "CSS Variables", "Figma", "Aria Patterns"],
    "summary": "Bridge design and frontend by auditing component contrast, keyboard flows, and scalable CSS custom properties.",
    "responsibilities": [
      "Audit existing UI components using keyboard-only and screen-reader testing.",
      "Define accessible focus ring, spacing, and state tokens.",
      "Create clear usage guidelines for designers and engineers."
    ],
    "requirements": [
      "Knowledge of WCAG 2.1 AA standards and semantic HTML.",
      "Experience building or documenting component libraries.",
      "Empathy for assistive technology users."
    ]
  },
  {
    "id": "int-009",
    "title": "Machine Learning Engineering Intern",
    "company": "SynthWave AI",
    "domain": "Data & AI",
    "workMode": "Hybrid",
    "location": "Bengaluru, KA",
    "stipend": 35000,
    "stipendDisplay": "₹35,000 / mo",
    "duration": "6 months",
    "durationMonths": 6,
    "deadline": "2027-01-10",
    "featured": false,
    "skills": ["PyTorch", "NLP", "Evaluation", "FastAPI"],
    "summary": "Build evaluation harnesses and lightweight inference endpoints for document extraction models.",
    "responsibilities": [
      "Curate labeled test sets and automate precision/recall reporting.",
      "Optimize batching and latency for FastAPI model endpoints.",
      "Document failure modes and edge cases across model versions."
    ],
    "requirements": [
      "Strong Python skills and experience with PyTorch or scikit-learn.",
      "Understanding of train/validation/test splits and overfitting.",
      "Experience using Git and virtual environments."
    ]
  },
  {
    "id": "int-010",
    "title": "Full-Stack Web Intern",
    "company": "CivicFlow Tech",
    "domain": "Engineering",
    "workMode": "Hybrid",
    "location": "Mumbai, MH",
    "stipend": 23000,
    "stipendDisplay": "₹23,000 / mo",
    "duration": "4 months",
    "durationMonths": 4,
    "deadline": "2026-12-27",
    "featured": false,
    "skills": ["JavaScript", "HTML/CSS", "REST APIs", "SQLite"],
    "summary": "Develop public-interest web portals with fast page loads, responsive tables, and clean REST integrations.",
    "responsibilities": [
      "Build responsive frontend views and integrate JSON REST endpoints.",
      "Handle loading, empty, and network error states gracefully.",
      "Write clear technical documentation for new modules."
    ],
    "requirements": [
      "Comfort working across frontend DOM scripting and backend routes.",
      "Strong debugging skills using browser DevTools.",
      "Clean, readable code style."
    ]
  },
  {
    "id": "int-011",
    "title": "Product Marketing Intern",
    "company": "LaunchPad SaaS",
    "domain": "Marketing",
    "workMode": "On-site",
    "location": "Gurugram, HR",
    "stipend": 18000,
    "stipendDisplay": "₹18,000 / mo",
    "duration": "3 months",
    "durationMonths": 3,
    "deadline": "2026-12-21",
    "featured": false,
    "skills": ["Positioning", "Product Demos", "Market Research", "Copywriting"],
    "summary": "Craft competitor battlecards, customer onboarding guides, and feature launch announcements.",
    "responsibilities": [
      "Analyze competitor messaging and summarize differentiation angles.",
      "Create concise walkthrough scripts and help-center articles.",
      "Support webinar and product launch checklists."
    ],
    "requirements": [
      "Clear storytelling and analytical research skills.",
      "Interest in B2B SaaS products and user onboarding.",
      "Reliable organization and deadline management."
    ]
  },
  {
    "id": "int-012",
    "title": "Associate Product Intern",
    "company": "FinLedger",
    "domain": "Product",
    "workMode": "Remote",
    "location": "Remote (India)",
    "stipend": 27000,
    "stipendDisplay": "₹27,000 / mo",
    "duration": "5 months",
    "durationMonths": 5,
    "deadline": "2027-01-03",
    "featured": false,
    "skills": ["Product Specs", "SQL", "A/B Testing", "UX Flows"],
    "summary": "Collaborate with fintech engineers to streamline invoice reconciliation workflows and dashboard usability.",
    "responsibilities": [
      "Map edge cases in multi-currency invoice workflows.",
      "Query funnel drop-off metrics and propose UX experiments.",
      "Partner with QA to validate acceptance criteria before release."
    ],
    "requirements": [
      "Strong analytical thinking and user empathy.",
      "Basic SQL or spreadsheet modeling experience.",
      "Portfolio or case study of a product teardown."
    ]
  }
];
