const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  // Create table
  db.run(`
    CREATE TABLE IF NOT EXISTS buses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      latitude REAL,
      longitude REAL
    )
  `);

  // Insert sample data
  db.run(`INSERT INTO buses (name, latitude, longitude) VALUES ('Bus 101', 12.9716, 77.5946)`);
  db.run(`INSERT INTO buses (name, latitude, longitude) VALUES ('Bus 102', 12.9352, 77.6245)`);
});

db.close(() => {
  console.log("Database created and sample data added ✅");
});