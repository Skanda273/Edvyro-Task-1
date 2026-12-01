# Integration Test Report — Task 3

## Test Suite Overview

- **Test File:** `tests/integration.test.js`
- **Test Runner:** Node.js built-in test runner (`node --test`)
- **Database Mode:** Ephemeral SQLite (`:memory:`) seeded from `data/integration-test-records.json`
- **Command to Run:**
  ```bash
  npm test
  ```

## Covered Test Cases

| # | Test Case | Endpoint / Layer | Expected Outcome |
| --- | --- | --- | --- |
| 1 | Security headers & `x-powered-by` removal | `GET /health` | `200 OK`; `CSP`, `nosniff`, `DENY`, `Referrer-Policy` present; `x-powered-by` absent |
| 2 | Integrated frontend delivery | `GET /` | `200 OK`; serves HTML containing `InternBoard` and `#application-form` |
| 3 | Filtering & SQL injection probe safety | `GET /api/internships` | `200 OK`; valid filters return expected records; `' OR 1=1 --` returns `0` records |
| 4 | Server-side application form validation | `POST /api/applications` | `400 VALIDATION_ERROR` with field details for invalid name, email, phone, `javascript:` URL, short note, and missing consent |
| 5 | Valid submission & duplicate prevention | `POST /api/applications` | First submit returns `201 Created` with non-PII receipt; duplicate email returns `409 DUPLICATE_APPLICATION` |
| 6 | Closed & non-existent internship checks | `POST /api/applications` | Closed role returns `409 ROLE_CLOSED`; missing ID returns `404 INTERNSHIP_NOT_FOUND` |
| 7 | Rate limit enforcement | `POST /api/applications` | Exceeding threshold returns `429 APPLICATION_RATE_LIMIT_EXCEEDED` with `Retry-After` header |

## Local Verification Log

Run `npm test` after `npm install` and record your observed output below before submitting:

```text
# Paste output of `npm test` here
```
