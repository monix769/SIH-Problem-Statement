
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.static(path.join(__dirname, "public"))); // serve frontend
app.use(express.json()); // parse JSON

// SQLite database file path
const DB_PATH = path.join(__dirname, "database.db");

// Connect to SQLite
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error("❌ Error connecting to database:", err.message);
    process.exit(1);
  } else {
    console.log("✅ Connected to SQLite database");
  }
});

// ✅ Create 'buses' table
const createBusesTable = `
CREATE TABLE IF NOT EXISTS buses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  route TEXT NOT NULL,
  capacity INTEGER NOT NULL
)
`;

db.run(createBusesTable, (err) => {
  if (err) console.error("❌ Error creating 'buses' table:", err.message);
  else console.log("✅ Table 'buses' is ready");
});

// ✅ Create 'vehicles' table for live GPS tracking
const createVehiclesTable = `
CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bus_no TEXT UNIQUE,
  latitude REAL,
  longitude REAL,
  last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
)
`;

db.run(createVehiclesTable, (err) => {
  if (err) console.error("❌ Error creating 'vehicles' table:", err.message);
  else console.log("✅ Table 'vehicles' is ready for tracking");
});


// -------- 🏠 Home Route --------
app.get("/", (req, res) => {
  res.send(`
    <h1>🚌 Public Transport Tracking API</h1>
    <p><b>Endpoints:</b></p>
    <ul>
      <li>GET /buses → List all buses</li>
      <li>POST /buses → Add a new bus</li>
      <li>POST /vehicles → Update GPS location</li>
      <li>GET /vehicles → Get all live bus locations</li>
      <li>GET /vehicle/:bus_no → Get latest location of specific bus</li>
    </ul>
  `);
});


// -------- 🚌 Add New Bus --------
app.post("/buses", (req, res) => {
  const { name, route, capacity } = req.body;

  if (!name || !route || !capacity) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const insertQuery = "INSERT INTO buses (name, route, capacity) VALUES (?, ?, ?)";
  db.run(insertQuery, [name, route, capacity], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Bus added successfully ✅", id: this.lastID });
  });
});


// -------- 🚌 Get All Buses --------
app.get("/buses", (req, res) => {
  db.all("SELECT * FROM buses", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


// -------- 📍 Update Vehicle Location (from gps_simulator.js) --------
app.post("/vehicles", (req, res) => {
  const { bus_no, latitude, longitude } = req.body;

  if (!bus_no || !latitude || !longitude) {
    return res.status(400).json({ error: "Missing data" });
  }

  db.run(
    `
    INSERT INTO vehicles (bus_no, latitude, longitude)
    VALUES (?, ?, ?)
    ON CONFLICT(bus_no)
    DO UPDATE SET
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      last_updated = CURRENT_TIMESTAMP;
    `,
    [bus_no, latitude, longitude],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: `Bus ${bus_no} location updated successfully ✅` });
    }
  );
});


// -------- 📍 Get All Bus Locations --------
app.get("/vehicles", (req, res) => {
  db.all("SELECT * FROM vehicles", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


// -------- 📍 Get Single Bus Location --------
app.get("/vehicle/:bus_no", (req, res) => {
  const { bus_no } = req.params;

  db.get("SELECT * FROM vehicles WHERE bus_no = ?", [bus_no], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Bus not found" });
    res.json(row);
  });
});


// -------- 🚀 Start Server --------
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});