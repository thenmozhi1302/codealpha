// ============================================================
// server.js - Backend for CodeAlpha Language Translation Tool
// Uses MyMemory Translation API (free, no credit card required)
// ============================================================

// Load environment variables from .env file
require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const fetch   = require("node-fetch");
const path    = require("path");

const app = express();

// ----------------------------------------------------------
// Configuration
// ----------------------------------------------------------
const PORT = process.env.PORT || 5000;

// Optional: add your MyMemory registered email to .env to
// raise the free daily quota from 1,000 words to 10,000 words.
const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL || "";

// ----------------------------------------------------------
// Middleware
// ----------------------------------------------------------

// CORS — allow the frontend origin (same server in production,
// Live Server port during development)
app.use(
  cors({
    origin: [
      "http://localhost:5000",
      "http://127.0.0.1:5000",
      "http://127.0.0.1:5500", // VS Code Live Server
      "http://localhost:5500",
    ],
    methods: ["GET", "POST"],
  })
);

// Parse JSON request bodies
app.use(express.json());

// Serve the frontend folder as static files so the whole app
// runs on a single port — no separate frontend server needed.
app.use(express.static(path.join(__dirname, "../frontend")));

// ----------------------------------------------------------
// POST /api/translate
// Body: { text: string, sourceLang: string, targetLang: string }
// ----------------------------------------------------------
app.post("/api/translate", async (req, res) => {
  const { text, sourceLang, targetLang } = req.body;

  // --- Input validation ---
  if (!text || typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({
      success: false,
      error: "Please enter some text to translate.",
    });
  }

  if (!sourceLang || !targetLang) {
    return res.status(400).json({
      success: false,
      error: "Source and target languages are required.",
    });
  }

  if (sourceLang !== "auto" && sourceLang === targetLang) {
    return res.status(400).json({
      success: false,
      error: "Source and target languages must be different.",
    });
  }

  if (text.trim().length > 5000) {
    return res.status(400).json({
      success: false,
      error: "Text is too long. Please keep it under 5,000 characters.",
    });
  }

  try {
    // Build the MyMemory API request URL
    // langpair format: "sourceLang|targetLang"  e.g. "en|fr"
    const langPair = `${sourceLang}|${targetLang}`;
    const apiUrl   = new URL("https://api.mymemory.translated.net/get");
    apiUrl.searchParams.set("q",        text.trim());
    apiUrl.searchParams.set("langpair", langPair);

    // Attach optional email to increase daily free quota
    if (MYMEMORY_EMAIL) {
      apiUrl.searchParams.set("de", MYMEMORY_EMAIL);
    }

    // Call the MyMemory translation API
    const apiResponse = await fetch(apiUrl.toString(), {
      method:  "GET",
      headers: { "Accept": "application/json" },
    });

    if (!apiResponse.ok) {
      return res.status(502).json({
        success: false,
        error: `Translation API returned HTTP ${apiResponse.status}. Please try again later.`,
      });
    }

    const data = await apiResponse.json();

    // MyMemory uses responseStatus 200 for success
    if (data.responseStatus !== 200) {
      if (data.responseStatus === 429) {
        return res.status(429).json({
          success: false,
          error:
            "Daily translation quota exceeded. Add your email to .env to increase the limit, or try again tomorrow.",
        });
      }
      return res.status(502).json({
        success: false,
        error: data.responseDetails || "Translation failed. Please try again.",
      });
    }

    // Return the translated text to the frontend
    return res.status(200).json({
      success:        true,
      translatedText: data.responseData.translatedText,
      sourceLang,
      targetLang,
    });
  } catch (err) {
    console.error("Translation error:", err.message);
    return res.status(500).json({
      success: false,
      error:
        "Could not connect to the translation service. Check your internet connection and try again.",
    });
  }
});

// ----------------------------------------------------------
// GET /api/health  —  quick server check
// ----------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Translation server is running." });
});

// ----------------------------------------------------------
// Catch-all: serve index.html for any unmatched route
// ----------------------------------------------------------
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ----------------------------------------------------------
// Start the server
// ----------------------------------------------------------
app.listen(PORT, () => {
  console.log(`\n✅  Translation server is running at http://localhost:${PORT}`);
  console.log(`    Open http://localhost:${PORT} in your browser.\n`);
});
