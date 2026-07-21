// Global entry point for the backend API

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const carRoutes = require("./routes/carRoutes");

const app = express();

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Simple health check so the client can show a "backend connected" state
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/cars", carRoutes);

// Serve uploaded car images statically
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Centralized error handler (e.g. multer file-type/size rejections)
app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof multer.MulterError || err.message === "Only image files are allowed") {
    return res.status(400).json({ error: err.message });
  }
  res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
