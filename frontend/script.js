// ============================================================
// script.js  —  Frontend for CodeAlpha Language Translation Tool
// Sends text to the Node.js backend; never calls the API directly
// so the API credentials stay safely on the server.
// ============================================================

// ----------------------------------------------------------
// API base URL
// Relative path works whether served by Express or Live Server
// because the backend proxies everything under /api/.
// ----------------------------------------------------------
const API_BASE = "/api";

// ----------------------------------------------------------
// Supported languages  (name → ISO 639-1 code)
// MyMemory accepts these codes as langpair values.
// ----------------------------------------------------------
const LANGUAGES = [
  { name: "Auto Detect",           code: "auto"  },
  { name: "Afrikaans",             code: "af"    },
  { name: "Albanian",              code: "sq"    },
  { name: "Arabic",                code: "ar"    },
  { name: "Armenian",              code: "hy"    },
  { name: "Azerbaijani",           code: "az"    },
  { name: "Basque",                code: "eu"    },
  { name: "Belarusian",            code: "be"    },
  { name: "Bengali",               code: "bn"    },
  { name: "Bosnian",               code: "bs"    },
  { name: "Bulgarian",             code: "bg"    },
  { name: "Catalan",               code: "ca"    },
  { name: "Chinese (Simplified)",  code: "zh-CN" },
  { name: "Chinese (Traditional)", code: "zh-TW" },
  { name: "Croatian",              code: "hr"    },
  { name: "Czech",                 code: "cs"    },
  { name: "Danish",                code: "da"    },
  { name: "Dutch",                 code: "nl"    },
  { name: "English",               code: "en"    },
  { name: "Esperanto",             code: "eo"    },
  { name: "Estonian",              code: "et"    },
  { name: "Finnish",               code: "fi"    },
  { name: "French",                code: "fr"    },
  { name: "Galician",              code: "gl"    },
  { name: "Georgian",              code: "ka"    },
  { name: "German",                code: "de"    },
  { name: "Greek",                 code: "el"    },
  { name: "Gujarati",              code: "gu"    },
  { name: "Haitian Creole",        code: "ht"    },
  { name: "Hebrew",                code: "he"    },
  { name: "Hindi",                 code: "hi"    },
  { name: "Hungarian",             code: "hu"    },
  { name: "Icelandic",             code: "is"    },
  { name: "Indonesian",            code: "id"    },
  { name: "Irish",                 code: "ga"    },
  { name: "Italian",               code: "it"    },
  { name: "Japanese",              code: "ja"    },
  { name: "Kannada",               code: "kn"    },
  { name: "Kazakh",                code: "kk"    },
  { name: "Korean",                code: "ko"    },
  { name: "Latvian",               code: "lv"    },
  { name: "Lithuanian",            code: "lt"    },
  { name: "Macedonian",            code: "mk"    },
  { name: "Malay",                 code: "ms"    },
  { name: "Maltese",               code: "mt"    },
  { name: "Marathi",               code: "mr"    },
  { name: "Nepali",                code: "ne"    },
  { name: "Norwegian",             code: "no"    },
  { name: "Persian",               code: "fa"    },
  { name: "Polish",                code: "pl"    },
  { name: "Portuguese",            code: "pt"    },
  { name: "Punjabi",               code: "pa"    },
  { name: "Romanian",              code: "ro"    },
  { name: "Russian",               code: "ru"    },
  { name: "Serbian",               code: "sr"    },
  { name: "Sinhala",               code: "si"    },
  { name: "Slovak",                code: "sk"    },
  { name: "Slovenian",             code: "sl"    },
  { name: "Spanish",               code: "es"    },
  { name: "Swahili",               code: "sw"    },
  { name: "Swedish",               code: "sv"    },
  { name: "Tamil",                 code: "ta"    },
  { name: "Telugu",                code: "te"    },
  { name: "Thai",                  code: "th"    },
  { name: "Turkish",               code: "tr"    },
  { name: "Ukrainian",             code: "uk"    },
  { name: "Urdu",                  code: "ur"    },
  { name: "Uzbek",                 code: "uz"    },
  { name: "Vietnamese",            code: "vi"    },
  { name: "Welsh",                 code: "cy"    },
];

// ----------------------------------------------------------
// DOM references
// ----------------------------------------------------------
const sourceLangSelect  = document.getElementById("sourceLang");
const targetLangSelect  = document.getElementById("targetLang");
const sourceTextArea    = document.getElementById("sourceText");
const translatedTextDiv = document.getElementById("translatedText");
const translateBtn      = document.getElementById("translateBtn");
const clearBtn          = document.getElementById("clearBtn");
const copyBtn           = document.getElementById("copyBtn");
const swapBtn           = document.getElementById("swapBtn");
const charCountEl       = document.getElementById("charCount");
const loadingIndicator  = document.getElementById("loadingIndicator");
const errorMessage      = document.getElementById("errorMessage");
const errorText         = document.getElementById("errorText");

// ----------------------------------------------------------
// Populate dropdowns on page load
// ----------------------------------------------------------
function populateLanguageDropdowns() {
  LANGUAGES.forEach((lang) => {
    // Source dropdown includes "Auto Detect"
    const optSrc = document.createElement("option");
    optSrc.value = lang.code;
    optSrc.textContent = lang.name;
    sourceLangSelect.appendChild(optSrc);

    // Target dropdown skips "Auto Detect" (must specify a target)
    if (lang.code !== "auto") {
      const optTgt = document.createElement("option");
      optTgt.value = lang.code;
      optTgt.textContent = lang.name;
      targetLangSelect.appendChild(optTgt);
    }
  });

  // Sensible defaults
  sourceLangSelect.value = "en";
  targetLangSelect.value = "fr";
}

// ----------------------------------------------------------
// UI state helpers
// ----------------------------------------------------------

function showLoading() {
  loadingIndicator.classList.remove("hidden");
  errorMessage.classList.add("hidden");
  translatedTextDiv.classList.add("hidden");
  translateBtn.disabled = true;
}

function hideLoading() {
  loadingIndicator.classList.add("hidden");
  translateBtn.disabled = false;
}

function showError(msg) {
  errorText.textContent = msg;
  errorMessage.classList.remove("hidden");
  translatedTextDiv.classList.add("hidden");
  copyBtn.disabled = true;
}

function showTranslation(text) {
  translatedTextDiv.textContent = text;
  translatedTextDiv.classList.remove("hidden");
  errorMessage.classList.add("hidden");
  copyBtn.disabled = false;
}

function resetOutput() {
  translatedTextDiv.innerHTML = '<span class="placeholder-text">Translation will appear here…</span>';
  translatedTextDiv.classList.remove("hidden");
  errorMessage.classList.add("hidden");
  loadingIndicator.classList.add("hidden");
  copyBtn.disabled = true;
}

function updateCharCount() {
  const len = sourceTextArea.value.length;
  charCountEl.textContent = `${len} / 5000`;
  charCountEl.classList.remove("warn", "limit");
  if      (len >= 5000) charCountEl.classList.add("limit");
  else if (len >= 4000) charCountEl.classList.add("warn");
}

// ----------------------------------------------------------
// Translate — POSTs to the backend
// ----------------------------------------------------------
async function translateText() {
  const text       = sourceTextArea.value.trim();
  const sourceLang = sourceLangSelect.value;
  const targetLang = targetLangSelect.value;

  // Client-side validation
  if (!text) {
    showError("Please enter some text before translating.");
    return;
  }
  if (sourceLang !== "auto" && sourceLang === targetLang) {
    showError("Source and target languages are the same. Please choose a different target language.");
    return;
  }

  showLoading();

  try {
    // The API key lives on the server — the frontend only calls /api/translate
    const response = await fetch(`${API_BASE}/translate`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ text, sourceLang, targetLang }),
    });

    const data = await response.json();
    hideLoading();

    if (data.success) {
      showTranslation(data.translatedText);
    } else {
      showError(data.error || "Translation failed. Please try again.");
    }
  } catch (err) {
    hideLoading();
    showError(
      "Could not reach the server. Make sure the backend is running " +
      "(run: npm start inside the backend/ folder)."
    );
  }
}

// ----------------------------------------------------------
// Copy translation to clipboard
// ----------------------------------------------------------
async function copyTranslation() {
  // Do nothing if only the placeholder is showing
  if (translatedTextDiv.querySelector(".placeholder-text")) return;

  const text = translatedTextDiv.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for older browsers
    const range = document.createRange();
    range.selectNodeContents(translatedTextDiv);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("copy");
    sel.removeAllRanges();
  }

  // Visual feedback
  const icon  = copyBtn.querySelector("i");
  const label = copyBtn.querySelector("span");
  copyBtn.classList.add("copied");
  icon.classList.replace("fa-copy", "fa-check");
  label.textContent = "Copied!";
  setTimeout(() => {
    copyBtn.classList.remove("copied");
    icon.classList.replace("fa-check", "fa-copy");
    label.textContent = "Copy";
  }, 2000);
}

// ----------------------------------------------------------
// Clear
// ----------------------------------------------------------
function clearAll() {
  sourceTextArea.value = "";
  updateCharCount();
  resetOutput();
  sourceTextArea.focus();
}

// ----------------------------------------------------------
// Swap languages
// ----------------------------------------------------------
function swapLanguages() {
  const srcVal = sourceLangSelect.value;
  const tgtVal = targetLangSelect.value;

  if (srcVal === "auto") {
    sourceLangSelect.value = tgtVal;
  } else {
    const srcHasTgt = !!sourceLangSelect.querySelector(`option[value="${tgtVal}"]`);
    if (srcHasTgt) sourceLangSelect.value = tgtVal;
    targetLangSelect.value = srcVal;
  }

  // Swap text if there is a real translation showing
  const hasTranslation =
    !translatedTextDiv.querySelector(".placeholder-text") &&
    translatedTextDiv.textContent.trim() !== "";

  if (hasTranslation) {
    sourceTextArea.value = translatedTextDiv.textContent;
    updateCharCount();
    resetOutput();
  }
}

// ----------------------------------------------------------
// Event listeners
// ----------------------------------------------------------
translateBtn.addEventListener("click",   translateText);
clearBtn    .addEventListener("click",   clearAll);
copyBtn     .addEventListener("click",   copyTranslation);
swapBtn     .addEventListener("click",   swapLanguages);
sourceTextArea.addEventListener("input", updateCharCount);

// Ctrl + Enter shortcut to translate
sourceTextArea.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") translateText();
});

// ----------------------------------------------------------
// Init
// ----------------------------------------------------------
populateLanguageDropdowns();
resetOutput();
