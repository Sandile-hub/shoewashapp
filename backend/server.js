// server.js (MySQL Version)

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "@Doctor22",
  database: "shoewash_db"
});

// Connect
db.connect(err => {
  if (err) {
    console.error("MySQL Error:", err);
    return;
  }
  console.log("Connected to MySQL");
});


// ================= ROUTES =================

// Get all bookings
app.get("/api/bookings", (req, res) => {
  db.query("SELECT * FROM bookings", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});


// Add booking
app.post("/api/bookings", (req, res) => {
  const { name, phone, service, brand, price } = req.body;

  const sql = `
    INSERT INTO bookings
    (name, phone, service, brand, price, status, paid)
    VALUES (?, ?, ?, ?, ?, 'Pending', 0)
  `;

  db.query(sql, [name, phone, service, brand, price], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      id: result.insertId,
      message: "Booking added"
    });
  });
});


// Make payment
app.put("/api/bookings/:id/pay", (req, res) => {
  const id = req.params.id;

  db.query(
    "UPDATE bookings SET paid=1, status='Ready' WHERE id=?",
    [id],
    err => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Payment successful" });
    }
  );
});


// Update status (Admin)
app.put("/api/bookings/:id/status", (req, res) => {
  const { status } = req.body;
  const id = req.params.id;

  db.query(
    "UPDATE bookings SET status=? WHERE id=?",
    [status, id],
    err => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Status updated" });
    }
  );
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  
});
