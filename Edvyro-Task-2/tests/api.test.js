const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { initDatabase } = require("../src/db/database");
const { createApp } = require("../src/app");

let db;
let server;
let baseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();
  return { status: response.status, headers: response.headers, body };
}

describe("Edvyro Internship Board REST API", () => {
  before(async () => {
    db = initDatabase({ dbPath: ":memory:", autoSeed: true });
    const app = createApp(db, { enableLogging: false });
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

  it("GET /health reports ok and connected database", async () => {
    const res = await request("/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, "ok");
    assert.equal(res.body.data.database, "connected");
  });

  it("GET /api/internships supports pagination and filtering", async () => {
    const page1 = await request("/api/internships?page=1&limit=4");
    assert.equal(page1.status, 200);
    assert.equal(page1.body.success, true);
    assert.equal(page1.body.data.length, 4);
    assert.equal(page1.body.meta.total, 10);
    assert.equal(page1.body.meta.totalPages, 3);
    assert.equal(page1.body.meta.hasNextPage, true);
    assert.equal(page1.body.meta.hasPrevPage, false);

    const filtered = await request(
      "/api/internships?domain=Engineering&workMode=Remote"
    );
    assert.equal(filtered.status, 200);
    assert.ok(filtered.body.data.length >= 1);
    for (const item of filtered.body.data) {
      assert.equal(item.domain, "Engineering");
      assert.equal(item.workMode, "Remote");
    }
  });

  it("GET /api/internships rejects invalid query params with 400", async () => {
    const res = await request("/api/internships?limit=500&domain=InvalidDomain");
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
    assert.equal(res.body.error.details.length, 2);
  });

  it("GET /api/internships/:id returns 200, 400 for invalid id, and 404 when missing", async () => {
    const ok = await request("/api/internships/1");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.id, 1);

    const invalid = await request("/api/internships/abc");
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, "INVALID_ID");

    const missing = await request("/api/internships/99999");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, "NOT_FOUND");
  });

  it("POST /api/internships creates a record and rejects invalid payloads", async () => {
    const bad = await request("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "A", stipend: -100, deadline: "2026-02-31" }),
    });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.code, "VALIDATION_ERROR");

    const payload = {
      title: "Platform Engineering Intern",
      company: "Skyline Labs",
      domain: "Engineering",
      workMode: "Remote",
      location: "Remote (India)",
      stipend: 32000,
      durationMonths: 6,
      deadline: "2027-02-15",
      featured: true,
      skills: ["Node.js", "SQLite", "Docker"],
      summary: "Build reliable internal developer APIs and automated database tests.",
    };

    const created = await request("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    assert.equal(created.body.data.title, payload.title);
    assert.deepEqual(created.body.data.skills, payload.skills);
    assert.equal(
      created.headers.get("location"),
      `/api/internships/${created.body.data.id}`
    );
  });

  it("PUT, PATCH, and DELETE /api/internships/:id update and remove records cleanly", async () => {
    const created = await request("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "QA Automation Intern",
        company: "Verity Works",
        domain: "Engineering",
        workMode: "Hybrid",
        location: "Pune, MH",
        stipend: 18000,
        durationMonths: 3,
        deadline: "2027-01-20",
        skills: ["JavaScript", "Playwright"],
        summary: "Automate regression suites for REST APIs and frontend flows.",
      }),
    });
    const id = created.body.data.id;

    // PATCH partial update
    const patched = await request(`/api/internships/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stipend: 21000, status: "closed" }),
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.body.data.stipend, 21000);
    assert.equal(patched.body.data.status, "closed");

    // Empty PATCH rejected
    const emptyPatch = await request(`/api/internships/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyPatch.status, 400);

    // PUT full replace requires all fields
    const badPut = await request(`/api/internships/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Incomplete" }),
    });
    assert.equal(badPut.status, 400);

    const fullPut = await request(`/api/internships/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Senior QA Automation Intern",
        company: "Verity Works",
        domain: "Engineering",
        workMode: "Remote",
        location: "Remote (India)",
        stipend: 24000,
        durationMonths: 4,
        deadline: "2027-01-25",
        status: "open",
        featured: false,
        skills: ["Node.js", "API Testing"],
        summary: "Lead automated API contract testing across microservices.",
      }),
    });
    assert.equal(fullPut.status, 200);
    assert.equal(fullPut.body.data.title, "Senior QA Automation Intern");
    assert.equal(fullPut.body.data.workMode, "Remote");

    // DELETE
    const deleted = await request(`/api/internships/${id}`, {
      method: "DELETE",
    });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data.deleted, true);

    const afterDelete = await request(`/api/internships/${id}`);
    assert.equal(afterDelete.status, 404);
  });

  it("Returns 400 INVALID_JSON on malformed JSON and 404 on unknown routes", async () => {
    const badJson = await request("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid json",
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.error.code, "INVALID_JSON");

    const unknown = await request("/api/unknown-endpoint");
    assert.equal(unknown.status, 404);
    assert.equal(unknown.body.error.code, "ROUTE_NOT_FOUND");
  });
});
