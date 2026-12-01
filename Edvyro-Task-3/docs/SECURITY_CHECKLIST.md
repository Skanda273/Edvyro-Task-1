# Security Checklist — Task 3 (Secure Application Integration)

| Control | Implementation | Location |
| --- | --- | --- |
| **Content Security Policy (CSP)** | Strict `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'` with zero inline scripts/styles. | `src/middleware/securityHeaders.js` |
| **Hardened HTTP Headers** | Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and disables `X-Powered-By`. | `src/middleware/securityHeaders.js`, `src/app.js` |
| **Rate Limiting** | Sliding/fixed-window rate limiter on `/api/*` (`120 req / 15m`) and stricter limit on `POST /api/applications` (`10 req / 15m`), returning `429` + `Retry-After`. | `src/middleware/rateLimiter.js`, `src/app.js` |
| **Parameterized SQL Queries** | All SQLite queries use `?` / `@named` parameter bindings and `ESCAPE '\'` for `LIKE` searches; user input is never interpolated into SQL strings. | `src/controllers/internships.controller.js`, `src/controllers/applications.controller.js` |
| **Allow-Listed Sorting** | `sort` query parameter maps strictly through an allow-listed `SORT_CLAUSES` dictionary. | `src/controllers/internships.controller.js` |
| **Client + Server Validation** | Both client (`public/js/app.js`) and server (`src/validators/application.validator.js`) validate lengths, email, phone, consent, and `http:`/`https:` URLs (blocking `javascript:`/`data:` URLs). | `src/validators/application.validator.js`, `public/js/app.js` |
| **Database Integrity Constraints** | Enforces `CHECK` constraints, `FOREIGN KEY (internship_id) ON DELETE CASCADE`, and `UNIQUE (internship_id, applicant_email)`. | `db/schema.sql` |
| **XSS-Safe DOM Rendering** | Frontend renders all API values using `document.createElement` and `.textContent` rather than `innerHTML`. | `public/js/app.js` |
| **Payload Size & Error Hygiene** | `express.json({ limit: "64kb" })`; `POST /api/applications` returns a non-PII receipt; unhandled errors do not expose stack traces in JSON responses. | `src/app.js`, `src/middleware/errorHandler.js` |
