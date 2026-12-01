const { initDatabase, seedDatabase } = require("./database");

function run() {
  const db = initDatabase({ autoSeed: false });
  try {
    const inserted = seedDatabase(db, { reset: true });
    console.log(`Seeded ${inserted} integration test internship records into SQLite.`);
  } finally {
    db.close();
  }
}

run();
