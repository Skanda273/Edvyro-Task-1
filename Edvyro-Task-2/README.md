# InternBoard REST API (Node.js + Express + SQLite)

A RESTful API for managing internship records with strict input validation, pagination, filtering, consistent JSON error envelopes, and persistent **SQLite** storage.

- **Repository:** https://github.com/Skanda273/Edvyro-Task-2

---

## Tech Stack

- **Runtime:** Node.js (`>= 18.17.0`)
- **Framework:** Express (`^4.21.2`)
- **Database:** SQLite via `better-sqlite3` (`^11.7.0`)
- **Testing:** Node.js built-in test runner (`node --test`)

---

## Project Structure

```text
Edvyro-Task-2/
├── data/
│   └── seed-internships.json        # Stable JSON seed records
├── db/
│   ├── schema.sql                   # SQLite table schema & indexes
│   └── sample-database.sql          # Ready-to-import SQLite schema + sample inserts
├── src/
│   ├── app.js                       # Express app, middleware, CORS & error handlers
│   ├── server.js                    # HTTP server startup & graceful shutdown
│   ├── controllers/
│   │   └── internships.controller.js
│   ├── db/
│   │   ├── database.js              # SQLite initialization & auto-seed logic
│   │   └── seed.js                  # CLI database re-seed script
│   ├── middleware/
│   │   └── errorHandler.js          # Uniform error envelope & 404 handler
│   ├── routes/
│   │   └── internships.routes.js
│   └── validators/
│       └── internship.validator.js  # Request body & query validation
├── tests/
│   └── api.test.js                  # Automated CRUD, pagination & validation tests
├── .env.example
├── .gitignore
└── package.json
```

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **(Optional) Configure environment variables:**
   Copy `.env.example` to `.env` if you want a custom `PORT` or `DB_PATH`. By default, the server listens on port `3000` and creates `data/internships.db` automatically.

3. **Seed the database (optional — auto-seeds on first startup if empty):**
   ```bash
   npm run seed
   ```
   Or import the standalone SQL file directly using SQLite CLI:
   ```bash
   sqlite3 data/internships.db < db/sample-database.sql
   ```

4. **Start the API server:**
   ```bash
   npm start
   # or with auto-reload during development:
   npm run dev
   ```

5. **Run automated tests:**
   ```bash
   npm test
   ```

---

## Data Model (`internships` table)

Defined in [`db/schema.sql`](db/schema.sql):

| Field (API)      | SQLite Column     | Type / Constraints                                                               |
| ---------------- | ----------------- | -------------------------------------------------------------------------------- |
| `id`             | `id`              | `INTEGER PRIMARY KEY AUTOINCREMENT`                                              |
| `title`          | `title`           | `TEXT NOT NULL` (2–120 chars)                                                    |
| `company`        | `company`         | `TEXT NOT NULL` (2–100 chars)                                                    |
| `domain`         | `domain`          | `Engineering`, `Design`, `Data & AI`, `Product`, `Marketing`, `Cybersecurity`    |
| `workMode`       | `work_mode`       | `Remote`, `Hybrid`, `On-site`                                                    |
| `location`       | `location`        | `TEXT NOT NULL` (2–120 chars)                                                    |
| `stipend`        | `stipend`         | `INTEGER NOT NULL` (`0` to `1000000`)                                            |
| `durationMonths` | `duration_months` | `INTEGER NOT NULL` (`1` to `24`)                                                 |
| `deadline`       | `deadline`        | `TEXT NOT NULL` (`YYYY-MM-DD` valid calendar date)                               |
| `status`         | `status`          | `open` (default) or `closed`                                                     |
| `featured`       | `featured`        | `boolean` (`0` or `1` in SQLite, default `false`)                                |
| `skills`         | `skills`          | JSON string array (up to 15 strings, 1–40 chars each)                            |
| `summary`        | `summary`         | `TEXT NOT NULL` (10–1000 chars)                                                  |
| `createdAt`      | `created_at`      | UTC ISO timestamp                                                                |
| `updatedAt`      | `updated_at`      | UTC ISO timestamp                                                                |

---

## API Contract & Endpoints

### Response Envelope

- **Single Resource / Mutation:**
  ```json
  {
    "success": true,
    "data": { "id": 1, "title": "..." }
  }
  ```
- **Paginated List:**
  ```json
  {
    "success": true,
    "data": [ ... ],
    "meta": {
      "page": 1,
      "limit": 6,
      "total": 10,
      "totalPages": 2,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
  ```
- **Errors (`400`, `404`, `500`):**
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid internship payload.",
      "details": [
        { "field": "stipend", "message": "stipend must be an integer between 0 and 1000000." }
      ]
    }
  }
  ```

### Endpoints Summary

| Method   | Path                   | Description                                      | Status Codes        |
| -------- | ---------------------- | ------------------------------------------------ | ------------------- |
| `GET`    | `/health`              | Health and SQLite connectivity check             | `200`               |
| `GET`    | `/api/internships`     | Paginated, filterable, sortable list             | `200`, `400`        |
| `GET`    | `/api/internships/:id` | Fetch a single internship by ID                  | `200`, `400`, `404` |
| `POST`   | `/api/internships`     | Create a new internship record                   | `201`, `400`        |
| `PUT`    | `/api/internships/:id` | Replace an existing internship record            | `200`, `400`, `404` |
| `PATCH`  | `/api/internships/:id` | Partially update an existing internship record   | `200`, `400`, `404` |
| `DELETE` | `/api/internships/:id` | Delete an internship record                      | `200`, `400`, `404` |

**Query parameters for `GET /api/internships`:**
- `page` (default `1`)
- `limit` (default `6`, max `50`)
- `search` (matches title, company, location, summary, or skills)
- `domain` (`Engineering`, `Design`, `Data & AI`, `Product`, `Marketing`, `Cybersecurity`)
- `workMode` (`Remote`, `Hybrid`, `On-site`)
- `status` (`open`, `closed`)
- `minStipend` (non-negative integer)
- `sort` (`featured`, `newest`, `stipend_desc`, `stipend_asc`, `deadline_asc`)

---

## API Examples (`curl`)

### 1. List internships with pagination & filters
```bash
curl "http://localhost:3000/api/internships?page=1&limit=5&domain=Engineering&workMode=Remote"
```

### 2. Get a single internship
```bash
curl http://localhost:3000/api/internships/1
```

### 3. Create a new internship (`POST`)
```bash
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cloud Infrastructure Intern",
    "company": "Nimbus Ops",
    "domain": "Engineering",
    "workMode": "Remote",
    "location": "Remote (India)",
    "stipend": 30000,
    "durationMonths": 6,
    "deadline": "2027-02-01",
    "featured": true,
    "skills": ["Node.js", "Linux", "SQLite"],
    "summary": "Build observability scripts and internal REST services for cloud deployments."
  }'
```

### 4. Partially update an internship (`PATCH`)
```bash
curl -X PATCH http://localhost:3000/api/internships/1 \
  -H "Content-Type: application/json" \
  -d '{
    "stipend": 32000,
    "status": "open"
  }'
```

### 5. Replace an internship (`PUT`)
```bash
curl -X PUT http://localhost:3000/api/internships/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Backend API Engineering Intern",
    "company": "PulseGrid Systems",
    "domain": "Engineering",
    "workMode": "Hybrid",
    "location": "Pune, MH",
    "stipend": 30000,
    "durationMonths": 6,
    "deadline": "2027-01-15",
    "status": "open",
    "featured": true,
    "skills": ["Node.js", "Express", "SQLite"],
    "summary": "Design reliable REST endpoints and automated integration tests."
  }'
```

### 6. Delete an internship (`DELETE`)
```bash
curl -X DELETE http://localhost:3000/api/internships/1
```

### 7. Example Validation Error (`400`)
```bash
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d '{ "title": "A", "stipend": -50 }'
```
