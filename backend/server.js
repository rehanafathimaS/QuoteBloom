
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Quote Generator Backend is Running!");
});

// Fetch random quote
app.get("/api/quote", async (req, res) => {
  console.log("NEW QUOTE API CALLED");

  try {
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("Quote API failed");
    }

    const data = await response.json();

    res.json({
      quote: data.quote,
      author: data.author
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch quote"
    });
  }
});

// Get favorite quotes
app.get("/api/favorites", (req, res) => {
  const favorites = db.prepare(
    "SELECT * FROM favorites ORDER BY id DESC"
  ).all();

  res.json(favorites);
});

// Save favorite quote
app.post("/api/favorites", (req, res) => {
  const { quote, author } = req.body;

  if (!quote || !author) {
    return res.status(400).json({
      message: "Quote and author are required"
    });
  }

  const result = db.prepare(
    "INSERT INTO favorites (quote, author) VALUES (?, ?)"
  ).run(quote, author);

  res.status(201).json({
    message: "Favorite saved successfully!",
    id: result.lastInsertRowid
  });
});

// Delete favorite quote
app.delete("/api/favorites/:id", (req, res) => {
  const result = db.prepare(
    "DELETE FROM favorites WHERE id = ?"
  ).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      message: "Favorite not found"
    });
  }

  res.json({
    message: "Favorite deleted successfully!"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
