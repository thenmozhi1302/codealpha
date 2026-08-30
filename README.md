# Language Translation Tool

**CodeAlpha AI Internship — Task 1**

A clean, fully responsive Language Translation Tool built with HTML, CSS, JavaScript (frontend) and Node.js + Express (backend), powered by the free [MyMemory Translation API](https://mymemory.translated.net).

---

## Features

- Translate between 70+ languages
- Auto Detect source language
- Swap source ↔ target language in one click
- Copy translation to clipboard
- Clear button resets the form
- Live character counter (5,000 character limit)
- Loading spinner during translation
- User-friendly error messages
- Fully responsive — desktop, tablet, and mobile
- API credentials never exposed in the frontend

---

## Project Structure

```
CodeAlpha_LanguageTranslationTool/
├── frontend/
│   ├── index.html      ← App markup
│   ├── style.css       ← Responsive styles
│   └── script.js       ← Frontend logic (fetch to backend)
├── backend/
│   ├── server.js       ← Express server + /api/translate
│   ├── package.json    ← Dependencies
│   └── .env.example    ← Environment variable template
├── .gitignore
└── README.md
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v14 or higher (includes npm)
- Internet connection (for the translation API)

---

## Setup Instructions

### 1. Open the project in VS Code

### 2. Open the integrated terminal (`Ctrl + ` `)

### 3. Navigate to the backend folder

```powershell
cd backend
```

### 4. Install dependencies

```powershell
npm install
```

### 5. Create the .env file

```powershell
Copy-Item .env.example .env
```

Open `backend/.env`. It looks like this:

```
PORT=5000
MYMEMORY_EMAIL=
```

Optionally add your free MyMemory email to raise the daily quota
from **1,000 words/day → 10,000 words/day**.
Register free at: https://mymemory.translated.net/app/registration.php

> **Never commit your `.env` file.** It is already in `.gitignore`.

### 6. Start the server

```powershell
npm start
```

You will see:

```
✅  Translation server is running at http://localhost:5000
    Open http://localhost:5000 in your browser.
```

### 7. Open the app

Visit **http://localhost:5000** in your browser.

---

## Development (auto-restart on file save)

```powershell
npm run dev
```

---

## How to Use

1. Type or paste text in the **Source Text** box
2. Choose **Translate From** language (or leave Auto Detect)
3. Choose **Translate To** language
4. Click **Translate** or press `Ctrl + Enter`
5. Use **Copy** to copy the result, **Clear** to reset

---

## API Endpoint

**POST** `/api/translate`

```json
// Request body
{ "text": "Hello!", "sourceLang": "en", "targetLang": "fr" }

// Success response
{ "success": true, "translatedText": "Bonjour !" }

// Error response
{ "success": false, "error": "Please enter some text to translate." }
```

**GET** `/api/health` — confirms the server is running.

---

## Tech Stack

| Layer    | Technology                       |
|----------|----------------------------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript  |
| Backend  | Node.js 14+, Express 4           |
| API      | MyMemory Translation (free)      |
| Fonts    | Google Fonts — Inter             |
| Icons    | Font Awesome 6                   |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Could not reach the server" | Run `npm start` inside `backend/` |
| Port 5000 already in use | Set `PORT=5001` in `backend/.env` |
| Daily quota exceeded | Add your email to `.env` or wait until tomorrow |
| `npm` not recognized | Install Node.js from https://nodejs.org |

---

## License

MIT — free to use for educational purposes.
