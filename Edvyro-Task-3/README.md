# InternBoard — Secure Application Integration (Task 3)

Full-stack internship board connecting an accessible vanilla HTML/CSS/JavaScript frontend to a hardened **Node.js + Express + SQLite** API with client and server validation, loading/failure/retry states, rate limiting, security headers, and automated integration tests.

- **Repository:** https://github.com/Skanda273/Edvyro-Task-3

---

## Deliverables Included

- **Integrated Frontend + API:** Served together by Express (`public/` + `src/`)
- **Security Checklist:** [`docs/SECURITY_CHECKLIST.md`](docs/SECURITY_CHECKLIST.md)
- **Test Report:** [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md)
- **Integration Test Records:** [`data/integration-test-records.json`](data/integration-test-records.json)

---

## Features & Passing Steps

1. **Live API Data with Loading, Failure, Empty & Retry States:**
   - Frontend loads paginated, filterable internships from `GET /api/internships`.
   - Displays a visible loading spinner, empty state, and error card (`role="alert"`) with a **Retry loading** button (plus a **Test API failure state** button in the footer).
2. **Application Form Validated on Both Client and Server:**
   - Accessible `<dialog>` form validates name, email, phone, `http://`/`https://` portfolio URL, cover note (`20–1000` chars), and consent checkbox on the client, and re-validates everything on the server (`POST /api/applications`).
   - Maps server-side `400 VALIDATION_ERROR` field details directly back to form inputs, handles `409 DUPLICATE_APPLICATION` / `409 ROLE_CLOSED`, and preserves form data on network/rate-limit errors.
3. **API Security Hardening:**
   - Strict `Content-Security-Policy` (no `unsafe-inline`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
   - Rate limiting on `/api/*` and stricter rate limiting on `POST /api/applications`.
   - 100% parameterized SQLite queries (`?` / `@named` bindings) with foreign key and unique constraints.

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **(Optional) Re-seed integration test records:**
   ```bash
   npm run seed
   ```

3. **Run the integrated full-stack app:**
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in your browser.

4. **Run the integration test suite:**
   ```bash
   npm test
   ```

---

## Project Structure

```text
Edvyro-Task-3/
├── data/
│   └── integration-test-records.json
├── db/
│   └── schema.sql
├── docs/
│   ├── SECURITY_CHECKLIST.md
│   └── TEST_REPORT.md
├── public/
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
├── src/
│   ├── app.js
│   ├── server.js
│   ├── controllers/
│   ├── db/
│   ├── middleware/
│   ├── routes/
│   └── validators/
├── tests/
│   └── integration.test.js
├── .env.example
├── .gitignore
└── package.json
```
