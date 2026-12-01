const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { initDatabase } = require("../src/db/database");
const { createApp } = require("../src/app");

let db;
let server;
let baseUrl;

async function jsonRequest(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  return { status: response.status, headers: response.headers, body };
}

describe("Task 3 — Secure Application Integration Tests", () => {
  before(async () => {
    db = initDatabase({ dbPath: ":memory:", autoSeed: true });
    const app = createApp(db, {
      enableLogging: false,
      rateLimitMaxApi: 100,
      rateLimitMaxApply: 20,
    });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (db) {
      db.close();
    }
  });

  it("Sets hardened security headers and disables x-powered-by", async () => {
    const res = await jsonRequest("/health");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(
      res.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin"
    );
    const csp = res.headers.get("content-security-policy") || "";
    assert.ok(csp.includes("default-src 'self'"));
    assert.ok(csp.includes("script-src 'self'"));
    assert.ok(!csp.includes("unsafe-inline"));
  });

  it("Serves the integrated frontend HTML at GET /", async () => {
    const res = await jsonRequest("/");
    assert.equal(res.status, 200);
    assert.ok(typeof res.body === "string");
    assert.ok(res.body.includes("InternBoard"));
    assert.ok(res.body.includes("application-form"));
  });

  it("Filters internships safely and neutralizes SQL injection probes", async () => {
    const filtered = await jsonRequest(
      "/api/internships?domain=Cybersecurity&workMode=Remote"
    );
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.data.length, 1);
    assert.equal(filtered.body.data[0].domain, "Cybersecurity");

    const sqliProbe = await jsonRequest(
      `/api/internships?search=${encodeURIComponent("' OR 1=1 --")}`
    );
    assert.equal(sqliProbe.status, 200);
    assert.equal(sqliProbe.body.data.length, 0);
  });

  it("Validates application submissions on the server (rejecting XSS URLs and invalid inputs)", async () => {
    const res = await jsonRequest("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId: 1,
        applicantName: "A",
        applicantEmail: "not-an-email",
        phone: "123",
        portfolioUrl: "javascript:alert(1)",
        coverNote: "Too short",
        consentAccepted: false,
      }),
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
    const fields = res.body.error.details.map((d) => d.field);
    assert.ok(fields.includes("applicantName"));
    assert.ok(fields.includes("applicantEmail"));
    assert.ok(fields.includes("phone"));
    assert.ok(fields.includes("portfolioUrl"));
    assert.ok(fields.includes("coverNote"));
    assert.ok(fields.includes("consentAccepted"));
  });

  it("Persists a valid application and rejects duplicate email submissions with 409", async () => {
    const validPayload = {
      internshipId: 1,
      applicantName: "Aarav Sharma",
      applicantEmail: "aarav.sharma@example.com",
      phone: "+91 98765 43210",
      portfolioUrl: "https://github.com/aarav-sharma",
      coverNote:
        "I built a secure Express API with parameterized SQLite queries and integration tests.",
      consentAccepted: true,
    };

    const created = await jsonRequest("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });

    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    assert.ok(Number.isInteger(created.body.data.applicationId));
    assert.equal(created.body.data.internshipId, 1);
    assert.equal(created.body.data.applicantEmail, undefined);

    const duplicate = await jsonRequest("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...validPayload,
        applicantEmail: "AARAV.SHARMA@example.com",
      }),
    });

    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.error.code, "DUPLICATE_APPLICATION");
  });

  it("Rejects applications for closed or missing internships", async () => {
    const closed = await jsonRequest("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId: 8,
        applicantName: "Priya Nair",
        applicantEmail: "priya.nair@example.com",
        phone: "+91 91234 56789",
        portfolioUrl: "https://github.com/priya-nair",
        coverNote:
          "Interested in contributing to backend engineering and automated test coverage.",
        consentAccepted: true,
      }),
    });
    assert.equal(closed.status, 409);
    assert.equal(closed.body.error.code, "ROLE_CLOSED");

    const missing = await jsonRequest("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId: 9999,
        applicantName: "Priya Nair",
        applicantEmail: "priya.nair@example.com",
        phone: "+91 91234 56789",
        portfolioUrl: "https://github.com/priya-nair",
        coverNote:
          "Interested in contributing to backend engineering and automated test coverage.",
        consentAccepted: true,
      }),
    });
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, "INTERNSHIP_NOT_FOUND");
  });

  it("Enforces rate limits and returns 429 with Retry-After header", async () => {
    const limitedDb = initDatabase({ dbPath: ":memory:", autoSeed: true });
    const limitedApp = createApp(limitedDb, {
      enableLogging: false,
      rateLimitWindowMs: 60_000,
      rateLimitMaxApi: 100,
      rateLimitMaxApply: 2,
    });

    let limitedServer;
    await new Promise((resolve) => {
      limitedServer = limitedApp.listen(0, resolve);
    });

    try {
      const { port } = limitedServer.address();
      const url = `http://127.0.0.1:${port}/api/applications`;

      const makeReq = (idx) =>
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            internshipId: 1,
            applicantName: `Tester ${idx}`,
            applicantEmail: `tester${idx}@example.com`,
            phone: "+91 90000 00001",
            portfolioUrl: "https://github.com/tester",
            coverNote:
              "Testing rate limiter enforcement on repeated POST submissions.",
            consentAccepted: true,
          }),
        });

      const r1 = await makeReq(1);
      const r2 = await makeReq(2);
      const r3 = await makeReq(3);

      assert.equal(r1.status, 201);
      assert.equal(r2.status, 201);
      assert.equal(r3.status, 429);
      assert.ok(r3.headers.get("retry-after"));
      const body3 = await r3.json();
      assert.equal(body3.error.code, "APPLICATION_RATE_LIMIT_EXCEEDED");
    } finally {
      await new Promise((resolve) => limitedServer.close(resolve));
      limitedDb.close();
    }
  });
});
