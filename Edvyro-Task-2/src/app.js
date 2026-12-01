const express = require("express");
const { createInternshipsRouter } = require("./routes/internships.routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp(db, { enableLogging = process.env.NODE_ENV !== "test" } = {}) {
  const app = express();

  app.disable("x-powered-by");

  // Basic CORS headers for local frontend integration
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    return next();
  });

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

  app.use(express.json({ limit: "100kb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        name: "Edvyro Internship Board REST API",
        version: "1.0.0",
        endpoints: {
          health: "GET /health",
          list: "GET /api/internships",
          detail: "GET /api/internships/:id",
          create: "POST /api/internships",
          replace: "PUT /api/internships/:id",
          update: "PATCH /api/internships/:id",
          remove: "DELETE /api/internships/:id",
        },
      },
    });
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

  app.use("/api/internships", createInternshipsRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
