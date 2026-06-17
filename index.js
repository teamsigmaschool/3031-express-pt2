import express from "express";
import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// =========================
// GET posts by author name
// =========================
app.get("/posts/author/:authorName", async (req, res) => {
  let client;
  try {
    client = await pool.connect();
    const query = "SELECT * FROM posts WHERE author = $1";
    const result = await client.query(query, [req.params.authorName]);
    res.json(result.rows); // return all posts (could be empty array)
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error occurred" });
  } finally {
    if (client) client.release();
  }
});

// ===============================
// DELETE all posts by author name
// ===============================
app.delete("/posts/author/:authorName", async (req, res) => {
  let client;
  try {
    client = await pool.connect();
    const query = "DELETE FROM posts WHERE author = $1";
    await client.query(query, [req.params.authorName]);
    res.json({ message: `All posts by ${req.params.authorName} deleted` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error occurred" });
  } finally {
    if (client) client.release();
  }
});

// =========================================
// GET posts created between two date values
// =========================================
app.get("/posts/dates/:startDate/:endDate", async (req, res) => {
  let client;
  try {
    client = await pool.connect();
    const query = `
      SELECT * FROM posts
      WHERE created_at BETWEEN $1 AND $2
      ORDER BY created_at ASC
    `;
    const { startDate, endDate } = req.params;
    const result = await client.query(query, [startDate, endDate]);
    res.json(result.rows); // return all posts in range
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error occurred" });
  } finally {
    if (client) client.release();
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
