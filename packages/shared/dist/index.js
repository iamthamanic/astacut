"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  API_BASE_URL: () => API_BASE_URL,
  API_TIMEOUT: () => API_TIMEOUT,
  APP_DESCRIPTION: () => APP_DESCRIPTION,
  APP_NAME: () => APP_NAME,
  APP_VERSION: () => APP_VERSION,
  CACHE_MAX_ITEMS: () => CACHE_MAX_ITEMS,
  CACHE_TTL_HOURS: () => CACHE_TTL_HOURS,
  CLAIM_CATEGORIES: () => CLAIM_CATEGORIES,
  DEFAULT_LANGUAGE: () => DEFAULT_LANGUAGE,
  ERROR_MESSAGES: () => ERROR_MESSAGES,
  FEATURES: () => FEATURES,
  MAX_TEXT_LENGTH: () => MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH: () => MIN_TEXT_LENGTH,
  SCORE_THRESHOLDS: () => SCORE_THRESHOLDS,
  SUPPORTED_LANGUAGES: () => SUPPORTED_LANGUAGES,
  TRUSTED_DOMAINS: () => TRUSTED_DOMAINS,
  UI: () => UI,
  UNTRUSTED_DOMAIN_PATTERNS: () => UNTRUSTED_DOMAIN_PATTERNS,
  calculateDomainScore: () => calculateDomainScore,
  calculateImageScore: () => calculateImageScore,
  calculateTextScore: () => calculateTextScore,
  cosineSimilarity: () => cosineSimilarity,
  delay: () => delay,
  extractDomain: () => extractDomain,
  formatScore: () => formatScore,
  generateEmbedding: () => generateEmbedding,
  getScoreColor: () => getScoreColor,
  getScoreEmoji: () => getScoreEmoji,
  getScoreExplanation: () => getScoreExplanation,
  getTrustLevel: () => getTrustLevel,
  getTrustLevelLabel: () => getTrustLevelLabel,
  hashText: () => hashText,
  sanitizeText: () => sanitizeText,
  truncate: () => truncate
});
module.exports = __toCommonJS(index_exports);

// src/types/index.ts
var getTrustLevel = (score) => {
  if (score >= 70) return "high";
  if (score >= 30) return "medium";
  if (score >= 0) return "low";
  return "unknown";
};

// src/utils/index.ts
function hashText(text) {
  let hash = 0;
  const normalized = text.toLowerCase().trim().replace(/\s+/g, " ");
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(12, "0");
}
function cosineSimilarity(a, b) {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
function extractDomain(url) {
  try {
    const urlObj = new URL(url.startsWith("http") ? url : `https://${url}`);
    return urlObj.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
function formatScore(score) {
  return `${Math.round(score)}%`;
}
function getScoreColor(score) {
  if (score >= 70) return "#10B981";
  if (score >= 30) return "#F59E0B";
  return "#EF4444";
}
function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}
function sanitizeText(text) {
  return text.replace(/[<>]/g, "").trim().slice(0, 5e3);
}
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function generateEmbedding(text) {
  const normalized = text.toLowerCase().trim();
  const vector = new Array(384).fill(0);
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i) % 384;
    vector[char] += normalized.charCodeAt(i) / 1e3;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (magnitude > 0) {
    return vector.map((v) => v / magnitude);
  }
  return vector;
}

// src/scoring/index.ts
function calculateTextScore(inputText, similarClaims) {
  const reasons = [];
  if (similarClaims.length === 0) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ["Keine \xE4hnlichen Behauptungen in der Datenbank gefunden"]
    };
  }
  const topMatch = similarClaims[0];
  let score = topMatch.confidenceScore;
  switch (topMatch.verifiedStatus) {
    case "true":
      reasons.push("Behauptung ist in unserer Datenbank als wahr verifiziert");
      break;
    case "false":
      score = Math.max(0, score - 30);
      reasons.push("Behauptung ist als falsch/Falschmeldung eingestuft");
      break;
    case "misleading":
      score = Math.max(0, score - 20);
      reasons.push("Behauptung ist irref\xFChrend oder verzerrt");
      break;
    default:
      reasons.push("Teilweise bekannte Behauptung, aber nicht vollst\xE4ndig verifiziert");
  }
  const avgSourceReliability = topMatch.sources.length > 0 ? topMatch.sources.reduce((sum, s) => sum + s.reliabilityScore, 0) / topMatch.sources.length : 50;
  score = Math.round(score * 0.7 + avgSourceReliability * 0.3);
  if (topMatch.sources.length > 0) {
    reasons.push(`${topMatch.sources.length} Quelle(n) gefunden`);
  }
  return {
    score,
    confidence: similarClaims.length > 1 ? 0.8 : 0.5,
    reasons
  };
}
function calculateDomainScore(domain, knownDomains) {
  const domainData = knownDomains.get(domain);
  if (!domainData) {
    return {
      score: 40,
      confidence: 0.3,
      reasons: ["Unbekannte Domain", "Keine Reputationsdaten verf\xFCgbar"]
    };
  }
  const reasons = [];
  let score = domainData.trustScore;
  if (domainData.reportCount > 10) {
    score = Math.max(0, score - 20);
    reasons.push(`${domainData.reportCount} Nutzer haben diese Domain gemeldet`);
  }
  if (score < 30) {
    reasons.push("Domain hat schlechte Reputation");
  } else if (score > 70) {
    reasons.push("Domain ist vertrauensw\xFCrdig");
  }
  return {
    score,
    confidence: 0.7,
    reasons
  };
}
function calculateImageScore(phash, knownImages) {
  if (!phash || !knownImages.has(phash)) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ["Bild nicht in Datenbank bekannt"]
    };
  }
  const imageData = knownImages.get(phash);
  const reasons = [];
  let score = 50;
  switch (imageData.status) {
    case "known_fake":
      score = 15;
      reasons.push("Bekanntes gef\xE4lschtes Bild");
      if (imageData.firstSeen) {
        reasons.push(`Erstmals gesehen: ${imageData.firstSeen}`);
      }
      break;
    case "known_real":
      score = 85;
      reasons.push("Bekanntes authentisches Bild");
      break;
    case "modified":
      score = 30;
      reasons.push("Bild wurde manipuliert oder verf\xE4lscht");
      break;
    default:
      reasons.push("Bild bekannt, aber Status unklar");
  }
  return {
    score,
    confidence: 0.8,
    reasons
  };
}
function getScoreExplanation(score) {
  if (score >= 80) {
    return "Hoch vertrauensw\xFCrdig - Mehrere verifizierte Quellen best\xE4tigen diese Information";
  }
  if (score >= 60) {
    return "Wahrscheinlich korrekt - Einige Quellen best\xE4tigen, aber mit Einschr\xE4nkungen";
  }
  if (score >= 40) {
    return "Unsicher - Widerspr\xFCchliche Informationen oder unzureichende Daten";
  }
  if (score >= 20) {
    return "Wahrscheinlich falsch - Mehrere Anzeichen f\xFCr Fehlinformation";
  }
  return "Nicht vertrauensw\xFCrdig - Bekannte Falschinformation oder Desinformation";
}
function getScoreEmoji(score) {
  if (score >= 70) return "\u2705";
  if (score >= 30) return "\u26A0\uFE0F";
  return "\u{1F6AB}";
}
function getTrustLevelLabel(score) {
  if (score >= 70) return "HOCH";
  if (score >= 30) return "MITTEL";
  if (score >= 0) return "NIEDRIG";
  return "UNBEKANNT";
}

// src/constants/index.ts
var APP_NAME = "Astacut";
var APP_VERSION = "1.0.0";
var APP_DESCRIPTION = "Faktencheck-Tool gegen Falschinformationen";
var API_BASE_URL = process.env.ASTACUT_API_URL || "https://api.astacut.app";
var API_TIMEOUT = 1e4;
var CACHE_MAX_ITEMS = 100;
var CACHE_TTL_HOURS = 24;
var SCORE_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 30,
  LOW: 0
};
var MAX_TEXT_LENGTH = 5e3;
var MIN_TEXT_LENGTH = 10;
var CLAIM_CATEGORIES = [
  "politics",
  "health",
  "science",
  "social",
  "technology",
  "environment",
  "economy",
  "other"
];
var SUPPORTED_LANGUAGES = ["de", "en", "fr", "es", "it"];
var DEFAULT_LANGUAGE = "de";
var ERROR_MESSAGES = {
  NETWORK_ERROR: "Netzwerkfehler. Bitte \xFCberpr\xFCfe deine Verbindung.",
  TIMEOUT_ERROR: "Anfrage hat zu lange gedauert. Bitte versuche es erneut.",
  INVALID_INPUT: "Ung\xFCltige Eingabe. Bitte \xFCberpr\xFCfe deine Daten.",
  SERVER_ERROR: "Serverfehler. Bitte versuche es sp\xE4ter erneut.",
  UNKNOWN_ERROR: "Ein unbekannter Fehler ist aufgetreten.",
  TOO_SHORT: "Text ist zu kurz. Mindestens 10 Zeichen erforderlich.",
  TOO_LONG: "Text ist zu lang. Maximal 5000 Zeichen erlaubt."
};
var UI = {
  MAX_SOURCES_DISPLAYED: 5,
  ANIMATION_DURATION_MS: 300,
  DEBOUNCE_MS: 300,
  SCORE_UPDATE_INTERVAL_MS: 100
};
var FEATURES = {
  ENABLE_ANALYTICS: false,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_FEEDBACK: true,
  ENABLE_DARK_MODE: false
  // Coming in Phase 4
};
var TRUSTED_DOMAINS = [
  "wikipedia.org",
  "bbc.com",
  "reuters.com",
  "apnews.com",
  "factcheck.org",
  "snopes.com",
  "politifact.com",
  "dpa-factchecking.com",
  "correctiv.org"
];
var UNTRUSTED_DOMAIN_PATTERNS = [
  /fake/i,
  /clickbait/i,
  /conspiracy/i,
  /hoax/i
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  API_BASE_URL,
  API_TIMEOUT,
  APP_DESCRIPTION,
  APP_NAME,
  APP_VERSION,
  CACHE_MAX_ITEMS,
  CACHE_TTL_HOURS,
  CLAIM_CATEGORIES,
  DEFAULT_LANGUAGE,
  ERROR_MESSAGES,
  FEATURES,
  MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH,
  SCORE_THRESHOLDS,
  SUPPORTED_LANGUAGES,
  TRUSTED_DOMAINS,
  UI,
  UNTRUSTED_DOMAIN_PATTERNS,
  calculateDomainScore,
  calculateImageScore,
  calculateTextScore,
  cosineSimilarity,
  delay,
  extractDomain,
  formatScore,
  generateEmbedding,
  getScoreColor,
  getScoreEmoji,
  getScoreExplanation,
  getTrustLevel,
  getTrustLevelLabel,
  hashText,
  sanitizeText,
  truncate
});
