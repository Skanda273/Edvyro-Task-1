const path = require("path");
const express = require("express");
const { createInternshipsRouter } = require("./routes/internships.routes");
const { createApplicationsRouter } = require("./routes/applications.routes");
const { createApplicationsController } = require("./controllers/applications.controller");
const { securityHeadersMiddleware } = require("./middleware/securityHeaders");
const { createRateLimiter } = require("./middleware/rateLimiter");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function createApp(
  db,
  {
    enableLogging = process.env.NODE_ENV !== "test",
    rateLimitWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    rateLimitMaxApi = Number(process.env.RATE_LIMIT_MAX_API) || 120,
    rateLimitMaxApply = Number(process.env.RATE_LIMIT_MAX_APPLY) || 10,
  } = {}
) {
  const app = express();

  app.disable("x-powered-by");
  app.use(securityHeadersMiddleware);

  if (enableLogging) {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        const ms = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
      });
      next();
    });
  }

  app.use(express.json({ limit: "64kb" }));

  const apiLimiter = createRateLimiter({
    windowMs: rateLimitWindowMs,
    max: rateLimitMaxApi,
    code: "RATE_LIMIT_EXCEEDED",
    message: "API rate limit exceeded. Please wait before sending more requests.",
  });

  const applyLimiter = createRateLimiter({
    windowMs: rateLimitWindowMs,
    max: rateLimitMaxApply,
    code: "APPLICATION_RATE_LIMIT_EXCEEDED",
    message:
      "Too many application submissions from this client. Please try again later.",
  });

  app.get("/health", (_req, res) => {
    const row = db.prepare("SELECT 1 AS ok").get();
    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        database: row && row.ok === 1 ? "connected" : "unknown",
      },
    });
  });

  app.use("/api", apiLimiter);

  const applicationsController = createApplicationsController(db);
  app.post(
    "/api/internships/:id/applications",
    applyLimiter,
    applicationsController.submitApplication
  );
  app.use("/api/internships", createInternshipsRouter(db));
  app.use("/api/applications", createApplicationsRouter(db, applyLimiter));

  // Unmatched API endpoints return JSON 404 rather than HTML
  app.use("/api", notFoundHandler);

  // Integrated static frontend
  app.use(express.static(PUBLIC_DIR));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
