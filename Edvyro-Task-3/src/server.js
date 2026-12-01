const { initDatabase } = require("./db/database");
const { createApp } = require("./app");

const PORT = Number(process.env.PORT) || 3000;

const db = initDatabase();
const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`Secure InternBoard app running at http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}. Closing HTTP server and SQLite connection...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
