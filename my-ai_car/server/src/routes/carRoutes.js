// Car image upload + AI diagnosis routes

const express = require("express");
const fs = require("fs");
const upload = require("../config/multer");

const routes = express.Router();

// Use 127.0.0.1 rather than "localhost": Node's fetch (undici) resolves
// "localhost" to ::1 first, and Ollama only listens on IPv4 by default, which
// makes every call fail instantly with ECONNREFUSED on machines where the
// IPv6 loopback resolves but isn't actually listened on.
const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma3";
const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:5000";

const DIAGNOSIS_PROMPT = `You are an expert car mechanic AI assistant.
The user has uploaded a photo of their car problem.

Please analyze the image and provide:
1. What you see (describe the problem)
2. Likely cause of the issue
3. Recommended fix or next steps
4. Urgency level: LOW / MEDIUM / HIGH

Keep the explanation simple and friendly for non-technical users.`;

// Image upload + AI analysis
routes.post("/upload", upload.single("image"), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file found in the request" });
  }

  const fileUrl = `${PUBLIC_URL}/uploads/car-images/${req.file.filename}`;

  try {
    const imageData = fs.readFileSync(req.file.path, { encoding: "base64" });

    // Give Ollama a generous but bounded window so a hung model doesn't hang the request forever
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120_000);

    let ollamaResponse;
    try {
      ollamaResponse = await fetch(OLLAMA_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          prompt: DIAGNOSIS_PROMPT,
          images: [imageData],
          stream: false,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama error: ${ollamaResponse.statusText}`);
    }

    const data = await ollamaResponse.json();

    return res.status(200).json({
      success: true,
      diagnosis: data.response,
      file: {
        name: req.file.filename,
        url: fileUrl,
      },
    });
  } catch (err) {
    const isAbort = err.name === "AbortError";
    return res.status(502).json({
      success: false,
      error: isAbort
        ? "The AI model took too long to respond. Is Ollama running and is the model loaded?"
        : "Failed to analyze image. Is Ollama running locally on port 11434?",
      file: {
        name: req.file.filename,
        url: fileUrl,
      },
    });
  }
});

module.exports = routes;
