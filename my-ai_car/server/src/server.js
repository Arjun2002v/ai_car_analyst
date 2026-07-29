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

// Vite auto-increments its port (5173 -> 5174 -> ...) whenever the default is
// already taken by another local project, so a single hardcoded origin is too
// brittle for local dev. Trust the configured origin plus any localhost/127.0.0.1
// origin regardless of port; anything else is rejected.
const LOCALHOST_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === CLIENT_ORIGIN || LOCALHOST_ORIGIN.test(origin)) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
  }),
);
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
